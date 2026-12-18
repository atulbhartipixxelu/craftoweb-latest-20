<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ContactCustomerMail extends Mailable
{
    public function __construct(public array $data) {}

    public function envelope(): Envelope
    {
        $from = (string) config('mail.from.address');
        if ($from === '' || str_ends_with($from, 'example.com')) {
            $from = 'info@craftoweb.com';
        }

        return new Envelope(
            from: new Address($from, 'Craftoweb'),
            replyTo: [new Address('info@craftoweb.com', 'Craftoweb')],
            subject: 'We received your message | Craftoweb',
        );
    }

    public function content(): Content
    {
        return new Content(view: 'emails.contact-customer');
    }
}