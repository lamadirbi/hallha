<?php
require __DIR__ . '/_bootstrap.php';

require_post();
check_origin();
$pdo = db();

$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$pdo->prepare('DELETE FROM hits WHERE t < ?')->execute([time() - 600]);
$st = $pdo->prepare('SELECT COUNT(*) FROM hits WHERE ip = ?');
$st->execute([$ip]);
if ((int)$st->fetchColumn() >= 10) {
    fail('محاولات كثيرة، جرّب بعد شوي.', 429);
}
$pdo->prepare('INSERT INTO hits (ip, t) VALUES (?, ?)')->execute([$ip, time()]);

$in = body_json();
$name = str_field($in, 'name', 120);
$major = str_field($in, 'major', 120);
$service = str_field($in, 'service', 120);
$subject = str_field($in, 'subject', 160);
$due = str_field($in, 'due', 40);
$source = str_field($in, 'source', 80);
$details = str_field($in, 'details', 5000);

if ($name === '' || $major === '' || $service === '' || mb_strlen($details) < 10) {
    fail('بيانات ناقصة.', 422);
}

$st = $pdo->prepare("INSERT INTO orders (created_at, name, phone, major, service, subject, due, source, details, price, status, notes) VALUES (?,?,?,?,?,?,?,?,?,0,'new','')");
$st->execute([
    date('Y-m-d H:i:s'),
    $name,
    '',
    $major,
    $service,
    $subject,
    $due,
    $source !== '' ? $source . ' — الموقع' : 'الموقع',
    $details,
]);

json_out(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
