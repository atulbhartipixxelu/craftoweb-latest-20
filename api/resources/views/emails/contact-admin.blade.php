@extends('emails.layout')

@section('preheader', 'New enquiry from ' . $data['name'])
@section('eyebrow', 'New enquiry')
@section('title', $data['name'] . ' wants to talk')
@section('intro', 'Someone just submitted the contact form on your website. Reply directly to this email to reach them.')

@section('body')
@php
    $rows = [
        'Name'    => $data['name'] ?? '',
        'Email'   => $data['email'] ?? '',
        'Phone'   => $data['phone'] ?? '',
        'Service' => $data['service'] ?? '',
        'Budget'  => $data['budget'] ?? '',
    ];
@endphp
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    @foreach ($rows as $label => $value)
        @if ($value)
        <tr>
            <td style="padding:10px 0;border-bottom:1px solid #e6eaf2;width:130px;font:600 11px Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#7a869c;vertical-align:top;">{{ $label }}</td>
            <td style="padding:10px 0;border-bottom:1px solid #e6eaf2;font:500 15px/1.5 Arial,sans-serif;color:#0f1f3d;">{{ $value }}</td>
        </tr>
        @endif
    @endforeach
</table>

<div style="margin-top:18px;padding:18px 20px;background:#f4f6fb;border-left:4px solid #e9a50c;border-radius:8px;">
    <div style="font:600 11px Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#7a869c;margin-bottom:8px;">Message</div>
    <div style="font:400 15px/1.7 Arial,sans-serif;color:#3d4a63;">{!! nl2br(e($data['message'] ?? '')) !!}</div>
</div>
@endsection

@section('cta', 'Reply to ' . explode(' ', $data['name'])[0])
@section('cta_link', 'mailto:' . $data['email'])