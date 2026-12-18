<?php

namespace App\Http\Controllers;

use App\Mail\ContactAdminMail;
use App\Mail\ContactCustomerMail;
use App\Models\Enquiry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        // Bots hidden field bhar dete hain. Insaan nahi.
        if ($request->filled('website')) {
            return response()->json(['ok' => true]);
        }

        $data = $request->validate([
            'first' => 'required|string|max:120',
            'last' => 'nullable|string|max:120',
            'email' => 'required|email|max:190',
            'phone' => 'nullable|string|max:60',
            'services' => 'nullable|array|max:12',
            'services.*' => 'string|max:120',
            'budget' => 'nullable|string|max:120',
            'message' => 'required|string|max:5000',
        ]);

        $name = trim(preg_replace('/\s+/', ' ', $data['first'].' '.($data['last'] ?? '')));
        $services = implode(', ', $data['services'] ?? []);

        $enquiry = Enquiry::create([
            'first' => $data['first'],
            'last' => $data['last'] ?? null,
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'services' => $data['services'] ?? [],
            'budget' => $data['budget'] ?? null,
            'message' => $data['message'],
        ]);

        // Mail templates ke liye data
        $mailData = [
            'name' => $name,
            'email' => $data['email'],
            'phone' => $data['phone'] ?? '',
            'service' => $services,
            'budget' => $data['budget'] ?? '',
            'message' => $data['message'],
        ];

        // 1) Team ko notification
        $mailed = false;
        try {
            Mail::to('info@craftoweb.com')->send(new ContactAdminMail($mailData));
            $mailed = true;
        } catch (\Throwable $exception) {
            report($exception);
        }

        $enquiry->update(['mailed' => $mailed]);

        // 2) Customer ko auto-reply (fail ho to bhi form success rahe)
        try {
            Mail::to($data['email'])->send(new ContactCustomerMail($mailData));
        } catch (\Throwable $exception) {
            report($exception);
        }

        return response()->json(['ok' => true]);
    }
}