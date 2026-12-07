<?php

namespace App\Http\Controllers;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class ContentController extends Controller
{
    public function index()
    {
        $seo = DB::table('seos')->get()->groupBy('seoable_type');

        return response()->json([
            'posts' => $this->withSeo($seo, 'posts', DB::table('posts')->where('published', 1)->orderByDesc('id')->get(), 'post'),
            'services' => $this->withSeo($seo, 'services', DB::table('services')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get(), 'service'),
            'testimonials' => $this->testimonialRows(true),
            'portfolio' => $this->withSeo($seo, 'portfolio', DB::table('portfolio')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get(), 'project'),
            'site' => $this->site(DB::table('seo_settings')->where('id', 1)->first()),
            'contact' => $this->contactSettingsRow(),
        ]);
    }

    public function posts()
    {
        $rows = DB::table('posts')->orderByDesc('id')->get();

        return response()->json($this->withSeo($this->seoRows(), 'posts', $rows, 'post'));
    }

    public function services()
    {
        $rows = DB::table('services')->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($this->withSeo($this->seoRows(), 'services', $rows, 'service'));
    }

    public function testimonials()
    {
        return response()->json($this->testimonialRows(false));
    }

    public function storeTestimonial(Request $request)
    {
        $data = $this->testimonialData($request);
        if ($data['name'] === '') {
            return response()->json(['error' => 'Add a name.'], 422);
        }
        if ($data['quote'] === '') {
            return response()->json(['error' => 'Add a quote.'], 422);
        }

        $id = DB::table('testimonials')->insertGetId($data);

        return response()->json($this->testimonialItem($id));
    }

    public function updateTestimonial(Request $request, int $id)
    {
        if (! DB::table('testimonials')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That testimonial was not found.'], 404);
        }

        $data = $this->testimonialData($request);
        if ($data['name'] === '') {
            return response()->json(['error' => 'Add a name.'], 422);
        }
        if ($data['quote'] === '') {
            return response()->json(['error' => 'Add a quote.'], 422);
        }

        DB::table('testimonials')->where('id', $id)->update($data);

        return response()->json($this->testimonialItem($id));
    }

    public function destroyTestimonial(int $id)
    {
        if (! DB::table('testimonials')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That testimonial was not found.'], 404);
        }

        DB::table('testimonials')->where('id', $id)->delete();

        return response()->json(['ok' => true]);
    }

    public function portfolio()
    {
        $rows = DB::table('portfolio')->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($this->withSeo($this->seoRows(), 'portfolio', $rows, 'project'));
    }

    public function storePortfolio(Request $request)
    {
        $data = $this->portfolioData($request);
        if ($data['title'] === '') {
            return response()->json(['error' => 'Add a title.'], 422);
        }
        if (DB::table('portfolio')->where('slug', $data['slug'])->exists()) {
            return response()->json(['error' => 'That slug is already used. Change the slug and try again.'], 422);
        }

        $id = DB::table('portfolio')->insertGetId($data);
        $this->saveSeo('portfolio', $id, $request);

        return response()->json($this->portfolioItem($id));
    }

    public function updatePortfolio(Request $request, int $id)
    {
        if (! DB::table('portfolio')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That project was not found.'], 404);
        }

        $data = $this->portfolioData($request);
        if ($data['title'] === '') {
            return response()->json(['error' => 'Add a title.'], 422);
        }
        if (DB::table('portfolio')->where('slug', $data['slug'])->where('id', '!=', $id)->exists()) {
            return response()->json(['error' => 'That slug is already used. Change the slug and try again.'], 422);
        }

        DB::table('portfolio')->where('id', $id)->update($data);
        $this->saveSeo('portfolio', $id, $request);

        return response()->json($this->portfolioItem($id));
    }

    public function destroyPortfolio(int $id)
    {
        if (! DB::table('portfolio')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That project was not found.'], 404);
        }

        DB::table('seos')->where('seoable_type', 'portfolio')->where('seoable_id', $id)->delete();
        DB::table('portfolio')->where('id', $id)->delete();

        return response()->json(['ok' => true]);
    }

    public function users(Request $request)
    {
        if ($request->user()->role !== 'superadmin') {
            return response()->json(['error' => 'Only a super admin can do that.'], 403);
        }

        return response()->json(DB::table('users')->orderBy('id')->get(['id', 'name', 'email', 'role', 'created_at']));
    }

    public function health()
    {
        return response()->json(['ok' => true, 'error' => '', 'store' => 'mysql']);
    }

    public function upload(Request $request)
    {
        if (! $request->hasFile('image')) {
            return response()->json(['error' => 'Choose an image.'], 400);
        }

        $file = $request->file('image');
        if (! $file->isValid()) {
            return response()->json(['error' => 'Upload failed.'], 400);
        }

        $allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (! in_array($file->getMimeType(), $allowed, true)) {
            return response()->json(['error' => 'Upload a JPG, PNG, WEBP or GIF.'], 400);
        }

        $dir = public_path('uploads');
        if (! is_dir($dir) && ! mkdir($dir, 0755, true) && ! is_dir($dir)) {
            return response()->json(['error' => 'Upload folder is not available.'], 500);
        }

        $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: 'jpg');
        $extension = preg_replace('/[^a-z0-9]/', '', $extension) ?: 'jpg';
        $name = bin2hex(random_bytes(16)).'.'.$extension;
        $file->move($dir, $name);

        $url = rtrim($request->getSchemeAndHttpHost(), '/').'/uploads/'.$name;

        return response()->json(['url' => $url]);
    }

    public function seoSettings()
    {
        return response()->json($this->site(DB::table('seo_settings')->where('id', 1)->first()));
    }

    public function updateSeoSettings(Request $request)
    {
        $data = [
            'site_title' => $request->input('site_title', ''),
            'site_description' => $request->input('site_description', ''),
            'meta_keywords' => $request->input('meta_keywords', ''),
            'og_image' => $request->input('og_image', ''),
            'canonical_url' => $request->input('canonical_url', ''),
            'google_analytics' => $request->input('google_analytics', ''),
            'search_console' => $request->input('search_console', ''),
            'no_index' => $request->boolean('no_index') ? 1 : 0,
        ];

        if (DB::table('seo_settings')->where('id', 1)->exists()) {
            DB::table('seo_settings')->where('id', 1)->update($data);
        } else {
            DB::table('seo_settings')->insert(['id' => 1, ...$data]);
        }

        return response()->json(['ok' => true]);
    }

    public function contactSettings()
    {
        return response()->json($this->contactSettingsRow());
    }

    public function updateContactSettings(Request $request)
    {
        try {
            $this->ensureMapColumn();
        } catch (\Throwable) {
            return response()->json(['error' => 'The map column is missing. Run the database update on the server.'], 500);
        }

        $raw = trim((string) $request->input('map_embed', ''));
        $embed = $raw === '' ? '' : $this->mapEmbed($raw);
        if ($raw !== '' && $embed === '') {
            $host = strtolower((string) (parse_url($raw, PHP_URL_HOST) ?? ''));
            $message = in_array($host, ['maps.app.goo.gl', 'goo.gl', 'g.co'], true)
                ? 'Short Maps links do not work here. In Google Maps choose Share, then Embed a map, and paste that link.'
                : 'That link could not be used. In Google Maps choose Share, then Embed a map, and paste that link.';

            return response()->json(['error' => $message], 422);
        }

        if (DB::table('seo_settings')->where('id', 1)->exists()) {
            DB::table('seo_settings')->where('id', 1)->update(['map_embed' => $embed]);
        } else {
            DB::table('seo_settings')->insert(['id' => 1, 'map_embed' => $embed]);
        }

        return response()->json(['ok' => true, 'map_embed' => $embed]);
    }

    private function contactSettingsRow(): array
    {
        try {
            $this->ensureMapColumn();
        } catch (\Throwable) {
            return ['map_embed' => ''];
        }

        $row = DB::table('seo_settings')->where('id', 1)->first();

        return ['map_embed' => $row->map_embed ?? ''];
    }

    private function ensureMapColumn(): void
    {
        $rows = DB::select("SHOW COLUMNS FROM `seo_settings` LIKE 'map_embed'");
        if (count($rows) > 0) {
            return;
        }

        Schema::table('seo_settings', function (Blueprint $table) {
            $table->text('map_embed')->nullable();
        });
    }

    private function mapEmbed(string $value): string
    {
        $value = trim($value);
        if (preg_match('/src=["\']([^"\']+)["\']/i', $value, $match)) {
            $value = html_entity_decode($match[1], ENT_QUOTES);
        }
        $value = html_entity_decode(trim($value), ENT_QUOTES);

        $direct = $this->allowedEmbed($value);
        if ($direct !== '') {
            return $direct;
        }

        $expanded = $this->expandMapLink($value);
        if ($expanded === '') {
            return '';
        }

        $direct = $this->allowedEmbed($expanded);
        if ($direct !== '') {
            return $direct;
        }

        return $this->allowedEmbed($this->embedFromMapsUrl($expanded));
    }

    private function expandMapLink(string $value): string
    {
        $host = strtolower((string) (parse_url($value, PHP_URL_HOST) ?? ''));
        if (in_array($host, ['maps.app.goo.gl', 'goo.gl', 'g.co'], true)) {
            return '';
        }

        return $value;
    }

    private function embedFromMapsUrl(string $value): string
    {
        if (preg_match('/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/', $value, $match)) {
            return 'https://maps.google.com/maps?q='.$match[1].','.$match[2].'&z=16&output=embed';
        }
        if (preg_match('/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/', $value, $match)) {
            return 'https://maps.google.com/maps?q='.$match[1].','.$match[2].'&z=16&output=embed';
        }

        $query = [];
        parse_str((string) parse_url($value, PHP_URL_QUERY), $query);
        if (! empty($query['q']) && is_string($query['q'])) {
            return 'https://maps.google.com/maps?q='.rawurlencode($query['q']).'&z=16&output=embed';
        }
        if (preg_match('#/maps/place/([^/@]+)#', $value, $match)) {
            $name = trim(urldecode(str_replace('+', ' ', $match[1])));
            if ($name !== '') {
                return 'https://maps.google.com/maps?q='.rawurlencode($name).'&z=16&output=embed';
            }
        }

        return '';
    }

    private function allowedEmbed(string $value): string
    {
        $parts = parse_url($value);
        $scheme = strtolower((string) ($parts['scheme'] ?? ''));
        $host = strtolower((string) ($parts['host'] ?? ''));
        $path = (string) ($parts['path'] ?? '');
        $google = in_array($host, ['www.google.com', 'google.com', 'maps.google.com'], true)
            && str_starts_with($path, '/maps')
            && (str_starts_with($path, '/maps/embed') || str_contains($value, 'output=embed'));
        $osm = $host === 'www.openstreetmap.org' && str_starts_with($path, '/export/embed');
        if ($scheme !== 'https' || (! $google && ! $osm)) {
            return '';
        }

        return $value;
    }

    private function portfolioData(Request $request): array
    {
        $title = trim((string) $request->input('title', ''));
        $slug = Str::slug(trim((string) $request->input('slug', ''))) ?: Str::slug($title) ?: 'project';
        $points = $request->input('points', []);
        if (! is_array($points)) {
            $points = [];
        }
        $points = array_values(array_filter(array_map(fn ($point) => trim((string) $point), $points)));
        $group = $request->input('group') === 'concept' ? 'concept' : 'work';

        return [
            'slug' => $slug,
            'title' => $title,
            'type' => trim((string) $request->input('type', '')),
            'summary' => trim((string) $request->input('summary', '')),
            'group_name' => $group,
            'image' => trim((string) $request->input('image', '')),
            'published' => $request->boolean('published', true) ? 1 : 0,
            'points' => json_encode($points),
        ];
    }

    private function portfolioItem(int $id): array
    {
        $row = DB::table('portfolio')->where('id', $id)->first();

        return $this->withSeo($this->seoRows(), 'portfolio', collect([$row]), 'project')->first();
    }

    private function saveSeo(string $type, int $id, Request $request): void
    {
        $data = [
            'meta_title' => mb_substr(trim((string) $request->input('meta_title', '')), 0, 70),
            'meta_description' => mb_substr(trim((string) $request->input('meta_description', '')), 0, 180),
            'meta_keywords' => mb_substr(trim((string) $request->input('meta_keywords', '')), 0, 255),
            'og_image' => trim((string) $request->input('og_image', '')),
            'canonical_url' => trim((string) $request->input('canonical_url', '')),
            'no_index' => $request->boolean('no_index') ? 1 : 0,
        ];
        $match = ['seoable_type' => $type, 'seoable_id' => $id];
        if (DB::table('seos')->where($match)->exists()) {
            DB::table('seos')->where($match)->update($data);

            return;
        }

        DB::table('seos')->insert([...$match, ...$data]);
    }

    private function seoRows()
    {
        return DB::table('seos')->get()->groupBy('seoable_type');
    }

    private function withSeo($seo, string $type, $rows, string $kind)
    {
        $byId = collect($seo->get($type, []))->keyBy('seoable_id');

        return $rows->map(function ($row) use ($byId, $kind) {
            $item = match ($kind) {
                'post' => $this->post($row),
                'service' => $this->service($row),
                default => $this->project($row),
            };
            $item['seo'] = $this->seo($byId->get($row->id));

            return $item;
        })->values();
    }

    private function post($row): array
    {
        return [
            'id' => $row->id,
            'slug' => $row->slug,
            'title' => $row->title,
            'text' => $row->excerpt,
            'excerpt' => $row->excerpt,
            'quote' => $row->quote,
            'body' => $row->body,
            'image' => $row->image,
            'tags' => $this->list($row->tags ?? null),
            'points' => $this->list($row->points ?? null),
            'published' => (bool) $row->published,
        ];
    }

    private function service($row): array
    {
        return [
            'id' => $row->id,
            'slug' => $row->slug,
            'code' => $row->code,
            'title' => $row->title,
            'blurb' => $row->blurb,
            'points' => $this->list($row->points ?? null),
            'timeline' => $row->timeline,
            'hot' => (bool) $row->hot,
            'published' => (bool) $row->published,
        ];
    }

    private function testimonialRows(bool $publishedOnly)
    {
        $this->ensureTestimonialImage();
        $query = DB::table('testimonials')->orderBy('sort_order')->orderBy('id');
        if ($publishedOnly) {
            $query->where('published', 1);
        }

        return $query->get()->map(fn ($row) => $this->review($row))->values();
    }

    private function testimonialItem(int $id): array
    {
        $this->ensureTestimonialImage();
        $row = DB::table('testimonials')->where('id', $id)->first();

        return $this->review($row);
    }

    private function testimonialData(Request $request): array
    {
        $this->ensureTestimonialImage();
        $name = trim((string) $request->input('name', ''));
        $initials = strtoupper(trim((string) $request->input('initials', '')));
        if ($initials === '' && $name !== '') {
            $initials = '';
            foreach (preg_split('/\s+/', $name) as $part) {
                $initials .= mb_strtoupper(mb_substr($part, 0, 1));
            }
        }
        $points = $request->input('points', []);
        if (! is_array($points)) {
            $points = [];
        }
        $points = array_values(array_filter(array_map(fn ($point) => trim((string) $point), $points)));

        return [
            'name' => $name,
            'initials' => mb_substr($initials, 0, 8),
            'role' => trim((string) $request->input('role', '')),
            'kind' => trim((string) $request->input('kind', '')) ?: 'Service',
            'quote' => trim((string) $request->input('quote', '')),
            'image' => trim((string) $request->input('image', '')),
            'published' => $request->boolean('published', true) ? 1 : 0,
            'points' => json_encode($points),
        ];
    }

    private function ensureTestimonialImage(): void
    {
        $rows = DB::select("SHOW COLUMNS FROM `testimonials` LIKE 'image'");
        if (count($rows) > 0) {
            return;
        }

        Schema::table('testimonials', function (Blueprint $table) {
            $table->string('image', 500)->nullable();
        });
    }

    private function review($row): array
    {
        return [
            'id' => $row->id,
            'initials' => $row->initials,
            'name' => $row->name,
            'role' => $row->role,
            'kind' => $row->kind,
            'quote' => $row->quote,
            'points' => $this->list($row->points ?? null),
            'image' => $row->image ?? '',
            'published' => (bool) $row->published,
        ];
    }

    private function project($row): array
    {
        return [
            'id' => $row->id,
            'slug' => $row->slug,
            'title' => $row->title,
            'type' => $row->type,
            'summary' => $row->summary,
            'group' => $row->group_name,
            'image' => $row->image,
            'points' => $this->list($row->points ?? null),
            'published' => (bool) $row->published,
        ];
    }

    private function seo($row): array
    {
        return [
            'meta_title' => $row->meta_title ?? '',
            'meta_description' => $row->meta_description ?? '',
            'meta_keywords' => $row->meta_keywords ?? '',
            'og_image' => $row->og_image ?? '',
            'canonical_url' => $row->canonical_url ?? '',
            'no_index' => (bool) ($row->no_index ?? false),
        ];
    }

    private function site($row): array
    {
        return [
            'site_title' => $row->site_title ?? 'Web Design, Development & Marketing | Craftoweb',
            'site_description' => $row->site_description ?? 'Craftoweb does web design, web development, full stack development, graphic design, SEO and digital marketing.',
            'meta_keywords' => $row->meta_keywords ?? '',
            'og_image' => $row->og_image ?? '',
            'canonical_url' => $row->canonical_url ?? '',
            'google_analytics' => $row->google_analytics ?? '',
            'search_console' => $row->search_console ?? '',
            'no_index' => (bool) ($row->no_index ?? false),
        ];
    }

    private function list($value): array
    {
        if (is_array($value)) {
            return $value;
        }
        if (! $value) {
            return [];
        }
        $parsed = json_decode($value, true);

        return is_array($parsed) ? $parsed : array_values(array_filter(array_map('trim', explode(',', $value))));
    }
}