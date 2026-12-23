<?php
/**
 * Salin file ini menjadi config.php di folder public_html/api/ pada subdomain toko.adinnugraha.site
 * dan isi kredensial Database MySQL dari hPanel Hostinger Anda.
 */
return [
    // Ganti dengan API Key acak yang kuat (minimal 32 karakter) di config.php (jangan commit config.php!)
    'api_key' => 'CHANGE_ME_STRONG_SECRET_KEY',

    // Kredensial MySQL dari Hostinger hPanel -> Databases
    // Jika belum mengisi MySQL (db_name kosong), API otomatis menggunakan fallback storage JSON privat.
    'db_host' => 'localhost',
    'db_name' => '',
    'db_user' => '',
    'db_pass' => '',

    // Domain yang diizinkan mengakses API dari browser (Web App)
    'allowed_origins' => [
        'https://toko.adinnugraha.site',
        'https://adinnugraha.site',
        'https://www.adinnugraha.site',
    ],
];
