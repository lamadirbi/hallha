<?php
require __DIR__ . '/_bootstrap.php';

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    json_out([
        'ok' => true,
        'authed' => is_authed(),
        'hasPassword' => get_setting($pdo, 'admin_password_hash') !== '',
    ]);
}

require_post();
check_origin();
$in = body_json();
$action = str_field($in, 'action', 32);

if ($action === 'login') {
    $hash = get_setting($pdo, 'admin_password_hash');
    if ($hash === '') {
        fail('ما في كلمة مرور مضبوطة عالسيرفر بعد.', 500);
    }
    $now = time();
    $blockUntil = (int)get_setting($pdo, 'login_block_until');
    if ($blockUntil > $now) {
        fail('محاولات كثيرة — جرّب بعد ' . max(1, (int)ceil(($blockUntil - $now) / 60)) . ' دقيقة.', 429);
    }
    $pw = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
    if (!password_verify($pw, $hash)) {
        $fails = (int)get_setting($pdo, 'login_fails') + 1;
        if ($fails >= 5) {
            set_setting($pdo, 'login_block_until', (string)($now + 300));
            $fails = 0;
        }
        set_setting($pdo, 'login_fails', (string)$fails);
        usleep(400000);
        fail('كلمة المرور غلط.', 401);
    }
    set_setting($pdo, 'login_fails', '0');
    set_setting($pdo, 'login_block_until', '0');
    start_session();
    session_regenerate_id(true);
    $_SESSION['hallha_admin'] = true;
    json_out(['ok' => true, 'authed' => true]);
}

if ($action === 'logout') {
    start_session();
    $_SESSION = [];
    session_destroy();
    json_out(['ok' => true]);
}

if ($action === 'change_password') {
    require_auth();
    $current = isset($in['current']) && is_string($in['current']) ? $in['current'] : '';
    $new = isset($in['new']) && is_string($in['new']) ? $in['new'] : '';
    $hash = get_setting($pdo, 'admin_password_hash');
    if ($hash === '' || !password_verify($current, $hash)) {
        fail('كلمة المرور الحالية غلط.', 403);
    }
    if (mb_strlen($new) < 8) {
        fail('كلمة المرور الجديدة لازم 8 أحرف عالأقل.', 422);
    }
    set_setting($pdo, 'admin_password_hash', password_hash($new, PASSWORD_DEFAULT));
    json_out(['ok' => true]);
}

fail('إجراء غير معروف.', 400);
