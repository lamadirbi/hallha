<?php
require __DIR__ . '/_bootstrap.php';

require_auth();
$pdo = db();

$month = date('Y-m');
$today = date('Y-m-d');
$week = date('Y-m-d', strtotime('+7 days'));

$orderCounts = ['new' => 0, 'progress' => 0, 'done' => 0, 'cancelled' => 0];
foreach ($pdo->query('SELECT status, COUNT(*) AS c FROM orders GROUP BY status') as $r) {
    if (isset($orderCounts[$r['status']])) {
        $orderCounts[$r['status']] = (int)$r['c'];
    }
}

$st = $pdo->prepare('SELECT COUNT(*) FROM orders WHERE created_at LIKE ?');
$st->execute([$month . '%']);
$ordersThisMonth = (int)$st->fetchColumn();

$revenueDone = (float)$pdo->query("SELECT COALESCE(SUM(price), 0) FROM orders WHERE status = 'done'")->fetchColumn();
$pipelineValue = (float)$pdo->query("SELECT COALESCE(SUM(price), 0) FROM orders WHERE status IN ('new', 'progress')")->fetchColumn();

$activeSubs = (int)$pdo->query("SELECT COUNT(*) FROM subscriptions WHERE status = 'active'")->fetchColumn();
$monthlySubRevenue = (float)$pdo->query("SELECT COALESCE(SUM(price), 0) FROM subscriptions WHERE status = 'active'")->fetchColumn();

$st = $pdo->prepare("SELECT COUNT(*) FROM subscriptions WHERE status = 'active' AND renew_date <> '' AND renew_date >= ? AND renew_date <= ?");
$st->execute([$today, $week]);
$renewingSoon = (int)$st->fetchColumn();

$recent = $pdo->query('SELECT id, created_at, name, service, price, status FROM orders ORDER BY id DESC LIMIT 6')->fetchAll();

json_out([
    'ok' => true,
    'stats' => [
        'orders' => [
            'total' => array_sum($orderCounts),
            'new' => $orderCounts['new'],
            'progress' => $orderCounts['progress'],
            'done' => $orderCounts['done'],
            'cancelled' => $orderCounts['cancelled'],
            'thisMonth' => $ordersThisMonth,
            'revenueDone' => round($revenueDone, 2),
            'pipelineValue' => round($pipelineValue, 2),
        ],
        'subscriptions' => [
            'active' => $activeSubs,
            'monthlyRevenue' => round($monthlySubRevenue, 2),
            'renewingSoon' => $renewingSoon,
        ],
        'recentOrders' => $recent,
    ],
]);
