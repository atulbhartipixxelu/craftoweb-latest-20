@extends('emails.layout')

@section('preheader', $subjectLine)
@section('eyebrow', 'Reply from Craftoweb')
@section('title', 'Hi ' . (explode(' ', trim($enquiry->first))[0] ?: 'there') . ',')
@section('intro', '')

@section('body')
<div style="font:400 15px/1.75 Arial,sans-serif;color:#3d4a63;">{!! nl2br(e($replyBody)) !!}</div>

<div style="margin-top:24px;padding:16px 18px;background:#f4f6fb;border-left:4px solid #e9a50c;border-radius:8px;">
    <div style="font:600 11px Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#7a869c;margin-bottom:6px;">Your original message</div>
    <div style="font:400 14px/1.65 Arial,sans-serif;color:#3d4a63;">{!! nl2br(e($enquiry->message)) !!}</div>
</div>
@endsection

@section('cta', 'Reply to this email')
@section('cta_link', 'mailto:info@craftoweb.com')