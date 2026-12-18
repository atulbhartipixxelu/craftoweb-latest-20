<?php

namespace App\Http\Controllers;

use App\Models\Enquiry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        // Bots hidden field bhar dete hain. Insaan nahi.
        if ($request->filled('website')) {
            return response()->json(['Boat is working' => true]);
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

        $body = "New enquiry from the website\n\n"
            ."Name: {$name}\n"
            ."Email: {$data['email']}\n"
            ."Phone: ".($data['phone'] ?? '-')."\n"
            ."Services: ".($services ?: '-')."\n"
            ."Budget: ".($data['budget'] ?? '-')."\n\n"
            ."Message:\n{$data['message']}\n";

        $mailed = false;
        try {
            Mail::raw($body, function ($message) use ($data, $name) {
                $from = (string) config('mail.from.address');
                if ($from === '' || str_ends_with($from, 'example.com')) {
                    $from = 'info@craftoweb.com';
                }
                $message->from($from, 'Craftoweb Website')
                    ->to('info@craftoweb.com')
                    ->replyTo($data['email'], $name)
                    ->subject('New enquiry from '.$name);
            });
            $mailed = true;
        } catch (\Throwable $exception) {
            report($exception);
        }

        $enquiry->update(['mailed' => $mailed]);

        return response()->json(['ok' => true]);
    }
}