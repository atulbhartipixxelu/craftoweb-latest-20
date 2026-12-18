@extends('emails.layout')

@section('preheader', 'We received your message and will reply shortly.')
@section('eyebrow', 'Message received')
@section('title', 'Thanks, ' . explode(' ', $data['name'])[0] . '!')
@section('intro', 'We have received your enquiry. Here is what to expect.')

@section('body')
<div style="font:600 11px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#7a869c;margin-bottom:6px;">What happens next</div>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%">
    @foreach ([
        'We read your brief and reply within <strong style="color:#0f1f3d;">1 business day</strong>.',
        'You receive a <strong style="color:#0f1f3d;">written estimate</strong> before any work begins.',
        'You approve the design first, then we build.',
    ] as $i => $step)
    <tr>
        <td style="width:34px;vertical-align:top;padding:6px 0;">
            <div style="width:26px;height:26px;border-radius:50%;background:#fdf3d6;color:#e9a50c;font:700 13px/26px Arial,sans-serif;text-align:center;">{{ $i + 1 }}</div>
        </td>
        <td style="padding:6px 0 6px 6px;font:400 15px/1.55 Arial,sans-serif;color:#3d4a63;">{!! $step !!}</td>
    </tr>
    @endforeach
</table>

<div style="margin-top:20px;padding:16px 18px;background:#f4f6fb;border-radius:10px;">
    <div style="font:600 11px Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#7a869c;margin-bottom:6px;">Your message</div>
    <div style="font:400 14px/1.65 Arial,sans-serif;color:#3d4a63;">{!! nl2br(e($data['message'] ?? '')) !!}</div>
</div>
@endsection

@section('cta', 'See our work')
@section('cta_link', 'https://craftoweb.com/portfolio')