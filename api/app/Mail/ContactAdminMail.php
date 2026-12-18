<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ContactAdminMail extends Mailable
{
    public function __construct(public array $data) {}

    public function envelope(): Envelope
    {
        $from = (string) config('mail.from.address');
        if ($from === '' || str_ends_with($from, 'example.com')) {
            $from = 'info@craftoweb.com';
        }

        $service = !empty($this->data['service']) ? ' (' . $this->data['service'] . ')' : '';

        return new Envelope(
            from: new Address($from, 'Craftoweb Website'),
            replyTo: [new Address($this->data['email'], $this->data['name'])],
            subject: 'New enquiry: ' . $this->data['name'] . $service,
        );
    }

    public function content(): Content
    {
        return new Content(view: 'emails.contact-admin');
    }
}