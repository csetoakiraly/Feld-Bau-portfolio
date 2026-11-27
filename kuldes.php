<?php
// Az ajánlatkérő űrlap feldolgozása. PHP-t futtató tárhelyen működik (a régi oldal is PHP-n futott).
// A címzett címet itt lehet átírni:
$cimzett = 'info@classic-design.hu';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: kapcsolat.html');
    exit;
}

// Robotszűrő: ezt a rejtett mezőt ember nem tölti ki.
if (!empty($_POST['weboldal'])) {
    header('Location: kapcsolat.html?ok=1');
    exit;
}

function mezo($nev, $max = 2000) {
    $v = isset($_POST[$nev]) ? trim((string) $_POST[$nev]) : '';
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}

$nev     = mezo('nev', 120);
$email   = mezo('email', 160);
$telefon = mezo('telefon', 40);
$tema    = mezo('tema', 60);
$uzenet  = mezo('uzenet', 5000);

if ($nev === '' || $uzenet === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    header('Location: kapcsolat.html?hiba=1');
    exit;
}

$nev_fejlec = preg_replace('/[\n<>"]/', '', $nev);

$targy = '=?UTF-8?B?' . base64_encode('Ajánlatkérés: ' . $tema . ' – ' . $nev_fejlec) . '?=';
$szoveg = "Név: $nev\nE-mail: $email\nTelefon: $telefon\nTéma: $tema\n\n$uzenet\n";
$fejlec = "From: Classic Design weboldal <$cimzett>\r\n"
        . "Reply-To: $email\r\n"
        . "MIME-Version: 1.0\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n";

$ok = mail($cimzett, $targy, $szoveg, $fejlec);
header('Location: kapcsolat.html?' . ($ok ? 'ok=1' : 'hiba=1'));
