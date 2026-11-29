<?php
/* ===========================================================
   Joyous Mineral: contact form handler (PHP hosting only)
   - Sends the enquiry to the business and a branded confirmation to the customer.
   - Built to reach the INBOX, not spam: real From address on your own domain,
     plain-text + HTML versions, proper Date / Message-ID headers, optional SMTP.
   GitHub Pages cannot run PHP. There the site falls back to FormSubmit.
   Setup steps are in DEPLOY-GUIDE.md.
   =========================================================== */

/* ---- SETTINGS: edit these ---- */
const TO_EMAIL        = 'joyousmineral@gmail.com';   // enquiries arrive here
const FROM_EMAIL      = 'no-reply@yourdomain.com';   // MUST be a real mailbox on YOUR domain (same domain the site runs on)
const FROM_NAME       = 'Joyous Mineral';
const SITE_NAME       = 'Joyous Mineral';
const SITE_URL        = 'https://YOUR-DOMAIN.com';   // your website address, no trailing slash
const PHONES          = '+91 63544 00553 / +91 99806 65094';
const ADDRESS         = 'Survey No. 827, Near HP Petrol Pump, Rajpardi, Ta. Jagadiya, Di. Bharuch 393115, Gujarat';
const COPY_TO_VISITOR = true;                        // send the customer a confirmation with their message
const MAX_PER_HOUR    = 6;                           // per visitor IP, stops spam floods

/* Optional but best for inbox delivery: send through a real mailbox (SMTP) instead of the server's mail().
   Leave SMTP_HOST empty to use plain PHP mail(). Example for a hosting mailbox:
   SMTP_HOST 'mail.yourdomain.com', SMTP_PORT 587, SMTP_SECURE 'tls', SMTP_USER 'no-reply@yourdomain.com', SMTP_PASS '...' */
const SMTP_HOST   = '';
const SMTP_PORT   = 587;
const SMTP_SECURE = 'tls';                           // 'tls' (port 587, STARTTLS) or 'ssl' (port 465)
const SMTP_USER   = '';
const SMTP_PASS   = '';

header('X-Content-Type-Options: nosniff');

function respond(bool $ok, string $msg, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => $ok, 'message' => $msg]);
    exit;
}
function clean(string $v, int $max, bool $oneLine = false): string {
    if ($oneLine) { $v = preg_replace('/[\r\n]+/', ' ', $v); }          // blocks email header injection
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $v);
    return jm_cut(trim($v), $max);
}
/* no mbstring needed: these work on any PHP host */
function jm_len(string $v): int { return preg_match_all('/./us', $v); }
function jm_cut(string $v, int $max): string { return jm_len($v) > $max ? implode('', array_slice(preg_split('//u', $v, -1, PREG_SPLIT_NO_EMPTY), 0, $max)) : $v; }
function header_text(string $v): string { return preg_match('/^[\x20-\x7E]*$/', $v) ? $v : '=?UTF-8?B?' . base64_encode($v) . '?='; }
function h(string $v): string { return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function mail_domain(): string { return substr(strrchr(FROM_EMAIL, '@') ?: '@localhost', 1); }

/* ---------- SMTP (tiny client, no libraries) ---------- */
function smtp_read($fp): string {
    $out = '';
    while (($line = fgets($fp, 515)) !== false) {
        $out .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') { break; }
    }
    return $out;
}
function smtp_cmd($fp, string $cmd, array $ok): bool {
    fwrite($fp, $cmd . "\r\n");
    $r = smtp_read($fp);
    return in_array((int)substr($r, 0, 3), $ok, true);
}
function smtp_send(string $to, string $rawHeaders, string $subject, string $body): bool {
    $host = (SMTP_SECURE === 'ssl' ? 'ssl://' : '') . SMTP_HOST;
    $fp = @stream_socket_client($host . ':' . SMTP_PORT, $en, $es, 15);
    if (!$fp) { return false; }
    stream_set_timeout($fp, 15);
    smtp_read($fp);
    $me = mail_domain();
    $ok = smtp_cmd($fp, "EHLO $me", [250]);
    if ($ok && SMTP_SECURE === 'tls') {
        $ok = smtp_cmd($fp, 'STARTTLS', [220]) && @stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && smtp_cmd($fp, "EHLO $me", [250]);
    }
    if ($ok && SMTP_USER !== '') {
        $ok = smtp_cmd($fp, 'AUTH LOGIN', [334]) && smtp_cmd($fp, base64_encode(SMTP_USER), [334]) && smtp_cmd($fp, base64_encode(SMTP_PASS), [235]);
    }
    $ok = $ok && smtp_cmd($fp, 'MAIL FROM:<' . FROM_EMAIL . '>', [250]) && smtp_cmd($fp, "RCPT TO:<$to>", [250, 251]) && smtp_cmd($fp, 'DATA', [354]);
    if ($ok) {
        $msg = "To: <$to>\r\nSubject: $subject\r\n" . $rawHeaders . "\r\n\r\n" . $body;
        $msg = preg_replace('/^\./m', '..', str_replace("\r\n", "\n", $msg));       // dot-stuffing
        $msg = str_replace("\n", "\r\n", $msg);
        fwrite($fp, $msg . "\r\n.\r\n");
        $ok = in_array((int)substr(smtp_read($fp), 0, 3), [250], true);
    }
    @smtp_cmd($fp, 'QUIT', [221]);
    fclose($fp);
    return $ok;
}

/* ---------- build + send one multipart (text + HTML) message ---------- */
function send_mail(string $to, string $subject, string $text, string $html, string $replyTo, string $replyName = ''): bool {
    $b = '=_jm_' . bin2hex(random_bytes(8));
    $headers = [
        'Date: ' . date('r'),
        'From: ' . header_text(FROM_NAME) . ' <' . FROM_EMAIL . '>',
        'Reply-To: ' . ($replyName !== '' ? header_text(str_replace('"', '', $replyName)) . ' ' : '') . '<' . $replyTo . '>',
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . mail_domain() . '>',
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $b . '"',
        'X-Auto-Response-Suppress: OOF, AutoReply',
    ];
    $body = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text))
          . "--$b\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html))
          . "--$b--\r\n";
    $subj = header_text($subject);
    if (SMTP_HOST !== '') {
        return smtp_send($to, implode("\r\n", $headers), $subj, $body);
    }
    return @mail($to, $subj, $body, implode("\r\n", $headers), '-f' . FROM_EMAIL);
}

/* ---------- branded HTML wrapper (table layout + inline CSS so every mail app renders it) ---------- */
function email_shell(string $title, string $intro, string $rowsHtml, string $footerHtml): string {
    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . h($title) . '</title></head>'
    . '<body style="margin:0;padding:0;background:#F3EAD8;font-family:Arial,Helvetica,sans-serif;color:#201A10;">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3EAD8;"><tr><td align="center" style="padding:28px 12px;">'
    . '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FBF6EA;border:1px solid #DACA9F;border-radius:18px;overflow:hidden;">'
    . '<tr><td style="background:#201A10;padding:26px 32px;"><div style="font-family:Georgia,\'Times New Roman\',serif;font-size:26px;letter-spacing:.5px;color:#E8C983;">Joyous Mineral</div>'
    . '<div style="font-size:12px;letter-spacing:3px;color:#C99A44;margin-top:4px;">PRECISION IN EVERY GRAIN</div></td></tr>'
    . '<tr><td style="padding:32px 32px 8px;"><h1 style="margin:0 0 12px;font-family:Georgia,\'Times New Roman\',serif;font-weight:normal;font-size:26px;line-height:1.25;color:#201A10;">' . h($title) . '</h1>'
    . '<p style="margin:0;font-size:16px;line-height:1.6;color:#6C5D46;">' . $intro . '</p></td></tr>'
    . '<tr><td style="padding:20px 32px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #DACA9F;">' . $rowsHtml . '</table></td></tr>'
    . '<tr><td style="padding:16px 32px 30px;font-size:14px;line-height:1.6;color:#6C5D46;">' . $footerHtml . '</td></tr>'
    . '<tr><td style="background:#EAE0C8;padding:16px 32px;font-size:12px;line-height:1.6;color:#6C5D46;">' . h(SITE_NAME) . ' &middot; ' . h(ADDRESS) . '</td></tr>'
    . '</table></td></tr></table></body></html>';
}
function email_row(string $label, string $value, bool $multiline = false): string {
    $v = $multiline ? nl2br(h($value), false) : h($value);
    return '<tr><td style="padding:12px 0;border-bottom:1px solid #DACA9F;font-size:13px;color:#6C5D46;width:130px;vertical-align:top;">' . h($label)
         . '</td><td style="padding:12px 0;border-bottom:1px solid #DACA9F;font-size:15px;color:#201A10;line-height:1.55;">' . $v . '</td></tr>';
}

/* =========================== request handling =========================== */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Use the contact form on the website.', 405);
}

/* accept JSON (from the site's script) or a normal form post */
$data = $_POST;
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== false) {
    $json = json_decode(file_get_contents('php://input'), true);
    if (is_array($json)) { $data = $json; }
}

if (!empty($data['_honey'])) { respond(true, 'OK'); }                    // a bot filled the hidden field
$t = (int)($data['_t'] ?? 0);                                            // time-trap: humans take more than 2.5 s to fill the form
if ($t > 0 && (microtime(true) * 1000 - $t) < 2500) { respond(true, 'OK'); }

$name    = clean((string)($data['name']    ?? ''), 100, true);
$phone   = clean((string)($data['phone']   ?? ''), 30,  true);
$email   = clean((string)($data['email']   ?? ''), 120, true);
$product = clean((string)($data['product'] ?? ''), 60,  true);
$message = clean((string)($data['message'] ?? ''), 3000);

$errors = [];
if (jm_len($name) < 2)                                   $errors[] = 'name';
if (!preg_match('/^[0-9+\-\s()]{7,16}$/', $phone))          $errors[] = 'phone';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))             $errors[] = 'email';
if (jm_len($message) < 10)                               $errors[] = 'message';
if ($errors) { respond(false, 'Please check: ' . implode(', ', $errors) . '.', 422); }

/* simple rate limit per IP */
$ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$file = sys_get_temp_dir() . '/jm_rl_' . md5($ip);
$now  = time();
$hits = is_file($file) ? array_filter(array_map('intval', explode("\n", (string)@file_get_contents($file))), fn($t) => $t > $now - 3600) : [];
if (count($hits) >= MAX_PER_HOUR) { respond(false, 'Too many enquiries. Please call ' . PHONES . '.', 429); }
$hits[] = $now;
@file_put_contents($file, implode("\n", $hits), LOCK_EX);

$when = date('d M Y, H:i');

/* ---- 1) enquiry to the business ---- */
$text = "New enquiry from the " . SITE_NAME . " website\n\n"
      . "Name:        $name\nPhone:       $phone\nEmail:       $email\nProduct:     $product\n\n"
      . "Requirement:\n$message\n\nSent: $when  |  IP: $ip\n\nPress Reply to answer the customer directly.\n";
$rows = email_row('Name', $name) . email_row('Phone', $phone) . email_row('Email', $email) . email_row('Product', $product) . email_row('Requirement', $message, true);
$html = email_shell('New website enquiry',
    'Received ' . h($when) . '. Press <strong>Reply</strong> to answer ' . h($name) . ' directly.',
    $rows,
    'Call: <a href="tel:' . h(preg_replace('/[^0-9+]/', '', $phone)) . '" style="color:#7A551C;">' . h($phone) . '</a>');
$sent = send_mail(TO_EMAIL, 'New enquiry: ' . $name . ' (' . $product . ')', $text, $html, $email, $name);
if (!$sent) { respond(false, 'Mail could not be sent from this server.', 500); }

/* ---- 2) confirmation to the customer (a failure here never fails the enquiry) ---- */
if (COPY_TO_VISITOR) {
    $first = explode(' ', $name)[0];
    $ctext = "Hello $first,\n\nThank you for contacting " . SITE_NAME . ". We have received your enquiry and will reply shortly, usually within one working day.\n\n"
           . "Your enquiry\n------------\nProduct: $product\nPhone: $phone\n\n$message\n\n"
           . "For urgent requirements call " . PHONES . ".\n\n" . SITE_NAME . "\n" . ADDRESS . "\n" . SITE_URL . "\n";
    $crows = email_row('Product', $product) . email_row('Phone', $phone) . email_row('Your message', $message, true);
    $chtml = email_shell('Thank you, ' . $first . '. We have your enquiry.',
        'Our team will reply shortly, usually within one working day. Here is a copy of what you sent us.',
        $crows,
        'Need it sooner? Call <a href="tel:+916354400553" style="color:#7A551C;">+91 63544 00553</a> or <a href="tel:+919980665094" style="color:#7A551C;">+91 99806 65094</a>.<br>'
        . 'Visit us at <a href="' . h(SITE_URL) . '" style="color:#7A551C;">' . h(preg_replace('#^https?://#', '', SITE_URL)) . '</a>.');
    send_mail($email, 'We received your enquiry: ' . SITE_NAME, $ctext, $chtml, TO_EMAIL, SITE_NAME);
}

respond(true, 'Thank you. Your enquiry has been sent.');
