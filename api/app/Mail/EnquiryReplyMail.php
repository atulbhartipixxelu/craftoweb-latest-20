<?php

namespace App\Mail;

use App\Models\Enquiry;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class EnquiryReplyMail extends Mailable
{
    public function __construct(
        public Enquiry $enquiry,
        public string $subjectLine,
        public string $replyBody,
    ) {}

    public function envelope(): Envelope
    {
        $from = (string) config('mail.from.address');
        if ($from === '' || str_ends_with($from, 'example.com')) {
            $from = 'info@craftoweb.com';
        }

        return new Envelope(
            from: new Address($from, 'Craftoweb'),
            replyTo: [new Address('info@craftoweb.com', 'Craftoweb')],
            subject: $this->subjectLine,
        );
    }

    public function content(): Content
    {
        return new Content(view: 'emails.enquiry-reply');
    }
}