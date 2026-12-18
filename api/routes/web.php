<?php

use Illuminate\Support\Facades\Route;
use App\Mail\ContactAdminMail;
use App\Mail\ContactCustomerMail;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/mail-preview/{type}', function ($type) {
    $data = [
        'name' => 'Mukesh Kumar',
        'email' => 'test@example.com',
        'phone' => '+91 90000 00000',
        'service' => 'Web Development, Graphic Design',
        'budget' => 'Not sure yet',
        'message' => "Ye ek test message hai.\nDusri line.",
    ];
    return $type === 'customer' ? new ContactCustomerMail($data) : new ContactAdminMail($data);
});
