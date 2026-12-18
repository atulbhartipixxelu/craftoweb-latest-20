@php
    $siteUrl = 'https://craftoweb.com';
    $logo    = $siteUrl . '/logo.png';   // public https link hona chahiye
    $gold = '#e9a50c'; $goldLight = '#f6c445'; $navy = '#0f1f3d';
    $text = '#3d4a63'; $muted = '#7a869c'; $line = '#e6eaf2'; $bg = '#f4f6fb';
    $serif = "Georgia, 'Times New Roman', serif";
    $sans  = "'Inter', Arial, Helvetica, sans-serif";
@endphp
<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:{{ $bg }};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">@yield('preheader')</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{{ $bg }};padding:32px 12px;">
<tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid {{ $line }};">

    <tr><td style="height:5px;background:{{ $gold }};background-image:linear-gradient(90deg,{{ $goldLight }},{{ $gold }});font-size:0;line-height:0;">&nbsp;</td></tr>

    <tr><td style="padding:28px 36px 8px;">
      <a href="{{ $siteUrl }}" style="text-decoration:none;">
        <img src="{{ $logo }}" alt="Craftoweb" height="42" style="display:block;height:42px;border:0;font:700 22px {{ $serif }};color:{{ $navy }};">
      </a>
    </td></tr>

    <tr><td style="padding:20px 36px 0;">
      <div style="font:600 11px {{ $sans }};letter-spacing:2.5px;text-transform:uppercase;color:{{ $gold }};">@yield('eyebrow')</div>
      <h1 style="margin:8px 0 0;font:700 28px/1.25 {{ $serif }};color:{{ $navy }};">@yield('title')</h1>
      <p style="margin:12px 0 0;font:400 15px/1.65 {{ $sans }};color:{{ $text }};">@yield('intro')</p>
    </td></tr>

    <tr><td style="padding:24px 36px 8px;">@yield('body')</td></tr>

    @hasSection('cta')
    <tr><td style="padding:8px 36px 28px;">
      <a href="@yield('cta_link')" style="display:inline-block;background:{{ $gold }};background-image:linear-gradient(135deg,{{ $goldLight }},{{ $gold }});color:{{ $navy }};font:600 15px {{ $sans }};text-decoration:none;padding:13px 26px;border-radius:999px;">@yield('cta') &rarr;</a>
    </td></tr>
    @else
    <tr><td style="height:20px;"></td></tr>
    @endif

    <tr><td style="padding:22px 36px;background:{{ $bg }};border-top:1px solid {{ $line }};">
      <p style="margin:0;font:400 12px/1.6 {{ $sans }};color:{{ $muted }};">
        <strong style="color:{{ $navy }};">Craftoweb</strong> &middot; Web design, development &amp; marketing<br>
        <a href="{{ $siteUrl }}" style="color:{{ $gold }};text-decoration:none;">craftoweb.com</a> &middot;
        <a href="mailto:info@craftoweb.com" style="color:{{ $gold }};text-decoration:none;">info@craftoweb.com</a>
      </p>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>