<?php

namespace App\Http\Controllers;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class ContentController extends Controller
{
    public function index()
    {
        $this->ensureAssigneeColumn();
        $seo = DB::table('seos')->get()->groupBy('seoable_type');
        $portfolio = $this->withSeo($seo, 'portfolio', DB::table('portfolio')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get(), 'project')
            ->map(function ($item) {
                unset($item['assignee_id']);

                return $item;
            })->values();

        return response()->json([
            'posts' => $this->withSeo($seo, 'posts', DB::table('posts')->where('published', 1)->orderByDesc('id')->get(), 'post'),
            'services' => $this->withSeo($seo, 'services', DB::table('services')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get(), 'service'),
            'testimonials' => $this->testimonialRows(true),
            'portfolio' => $portfolio,
            'site' => $this->site(DB::table('seo_settings')->where('id', 1)->first()),
            'contact' => $this->contactSettingsRow(),
            'social' => $this->socialAccounts(),
        ]);
    }

    public function posts(Request $request)
    {
        if ($denied = $this->deny($request, 'posts')) {
            return $denied;
        }
        $rows = DB::table('posts')->orderByDesc('id')->get();

        return response()->json($this->withSeo($this->seoRows(), 'posts', $rows, 'post'));
    }

    public function services(Request $request)
    {
        if ($denied = $this->deny($request, 'services')) {
            return $denied;
        }
        $rows = DB::table('services')->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($this->withSeo($this->seoRows(), 'services', $rows, 'service'));
    }

    public function testimonials(Request $request)
    {
        if ($denied = $this->deny($request, 'testimonials')) {
            return $denied;
        }

        return response()->json($this->testimonialRows(false));
    }

    public function storeTestimonial(Request $request)
    {
        if ($denied = $this->deny($request, 'testimonials', true)) {
            return $denied;
        }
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

    public function updateTestimonial(Request $request, $id)
    {
        $id = (int) $id;
        if ($denied = $this->deny($request, 'testimonials', true)) {
            return $denied;
        }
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

    public function destroyTestimonial(Request $request, $id)
    {
        $id = (int) $id;
        if ($denied = $this->deny($request, 'testimonials', true)) {
            return $denied;
        }
        if (! DB::table('testimonials')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That testimonial was not found.'], 404);
        }

        DB::table('testimonials')->where('id', $id)->delete();

        return response()->json(['ok' => true]);
    }

    public function portfolio(Request $request)
    {
        if ($denied = $this->deny($request, 'portfolio')) {
            return $denied;
        }
        $this->ensureAssigneeColumn();
        $rows = DB::table('portfolio')->orderBy('sort_order')->orderBy('id')->get();
        $names = DB::table('users')->pluck('name', 'id');

        return response()->json($this->withSeo($this->seoRows(), 'portfolio', $rows, 'project')->map(function ($item) use ($names) {
            $item['assignee_name'] = $names[$item['assignee_id'] ?? 0] ?? '';

            return $item;
        })->values());
    }

    public function storePortfolio(Request $request)
    {
        if ($denied = $this->deny($request, 'portfolio', true)) {
            return $denied;
        }
        $this->ensureAssigneeColumn();
        $data = $this->portfolioData($request);
        $data = $this->withAssignee($request, $data);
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

    public function updatePortfolio(Request $request, $id)
    {
        $id = (int) $id;
        if ($denied = $this->deny($request, 'portfolio', true)) {
            return $denied;
        }
        if (! DB::table('portfolio')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That project was not found.'], 404);
        }

        $this->ensureAssigneeColumn();
        $data = $this->portfolioData($request);
        $data = $this->withAssignee($request, $data);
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

    public function destroyPortfolio(Request $request, $id)
    {
        $id = (int) $id;
        if ($denied = $this->deny($request, 'portfolio', true)) {
            return $denied;
        }
        if (! DB::table('portfolio')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That project was not found.'], 404);
        }

        DB::table('seos')->where('seoable_type', 'portfolio')->where('seoable_id', $id)->delete();
        DB::table('portfolio')->where('id', $id)->delete();

        return response()->json(['ok' => true]);
    }

    public function team(Request $request)
    {
        return response()->json(DB::table('users')->orderBy('name')->get(['id', 'name', 'role']));
    }

    public function users(Request $request)
    {
        if ($denied = $this->deny($request, 'users')) {
            return $denied;
        }
        $this->ensureRoleColumn();

        return response()->json(DB::table('users')->orderBy('id')->get(['id', 'name', 'email', 'role', 'created_at']));
    }

    public function storeUser(Request $request)
    {
        if ($denied = $this->deny($request, 'users', true)) {
            return $denied;
        }
        $this->ensureRoleColumn();
        $data = $this->userInput($request, true);
        if ($data['error'] !== '') {
            return response()->json(['error' => $data['error']], 422);
        }
        if (DB::table('users')->where('email', $data['email'])->exists()) {
            return response()->json(['error' => 'That email is already used.'], 422);
        }

        $id = DB::table('users')->insertGetId([
            'name' => $data['name'],
            'email' => $data['email'],
            'password_hash' => Hash::make($data['password']),
            'role' => $data['role'],
        ]);

        return response()->json($this->userRow($id));
    }

    public function updateUser(Request $request, $id)
    {
        $id = (int) $id;
        if ($denied = $this->deny($request, 'users', true)) {
            return $denied;
        }
        if (! DB::table('users')->where('id', $id)->exists()) {
            return response()->json(['error' => 'That user was not found.'], 404);
        }
        $this->ensureRoleColumn();
        $data = $this->userInput($request, false);
        if ($data['error'] !== '') {
            return response()->json(['error' => $data['error']], 422);
        }
        if (DB::table('users')->where('email', $data['email'])->where('id', '!=', $id)->exists()) {
            return response()->json(['error' => 'That email is already used.'], 422);
        }
        if ((int) $request->user()->id === $id && $data['role'] !== 'superadmin') {
            return response()->json(['error' => 'Keep your own account as Super admin.'], 422);
        }

        $update = [
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role'],
        ];
        if ($data['password'] !== '') {
            $update['password_hash'] = Hash::make($data['password']);
        }
        DB::table('users')->where('id', $id)->update($update);

        return response()->json($this->userRow($id));
    }

    public function destroyUser(Request $request, $id)
    {
        $id = (int) $id;
        if ($denied = $this->deny($request, 'users', true)) {
            return $denied;
        }
        $row = DB::table('users')->where('id', $id)->first();
        if (! $row) {
            return response()->json(['error' => 'That user was not found.'], 404);
        }
        if ((int) $request->user()->id === $id) {
            return response()->json(['error' => 'You cannot delete your own account.'], 422);
        }
        if ($row->role === 'superadmin' && DB::table('users')->where('role', 'superadmin')->count() < 2) {
            return response()->json(['error' => 'Keep at least one Super admin.'], 422);
        }

        DB::table('users')->where('id', $id)->delete();

        return response()->json(['ok' => true]);
    }

    public function health()
    {
        return response()->json(['ok' => true, 'error' => '', 'store' => 'mysql']);
    }

    public function upload(Request $request)
    {
        $role = (string) $request->user()->role;
        $edit = $this->roleAccess()[$role]['edit'] ?? [];
        if (count(array_intersect($edit, ['posts', 'services', 'testimonials', 'portfolio', 'seo'])) === 0) {
            return response()->json(['error' => 'Your role cannot do that.'], 403);
        }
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

    public function seoSettings(Request $request)
    {
        if ($denied = $this->deny($request, 'seo')) {
            return $denied;
        }

        return response()->json($this->site(DB::table('seo_settings')->where('id', 1)->first()));
    }

    public function updateSeoSettings(Request $request)
    {
        if ($denied = $this->deny($request, 'seo', true)) {
            return $denied;
        }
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

    public function contactSettings(Request $request)
    {
        if ($denied = $this->deny($request, 'contact')) {
            return $denied;
        }

        return response()->json($this->contactSettingsRow());
    }

    public function updateContactSettings(Request $request)
    {
        if ($denied = $this->deny($request, 'contact', true)) {
            return $denied;
        }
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

    public function socialSettings(Request $request)
    {
        if ($denied = $this->deny($request, 'social')) {
            return $denied;
        }

        return response()->json(['accounts' => $this->socialAccounts()]);
    }

    public function updateSocialSettings(Request $request)
    {
        if ($denied = $this->deny($request, 'social', true)) {
            return $denied;
        }
        try {
            $this->ensureSocialColumn();
        } catch (\Throwable) {
            return response()->json(['error' => 'The social column is missing. Run the database update on the server.'], 500);
        }

        $cleaned = $this->cleanSocialInput($request->input('accounts', []));
        if ($cleaned['error'] !== '') {
            return response()->json(['error' => $cleaned['error']], 422);
        }

        $json = json_encode($cleaned['accounts']);
        if (DB::table('seo_settings')->where('id', 1)->exists()) {
            DB::table('seo_settings')->where('id', 1)->update(['social_links' => $json]);
        } else {
            DB::table('seo_settings')->insert(['id' => 1, 'social_links' => $json]);
        }

        return response()->json(['ok' => true, 'accounts' => $cleaned['accounts']]);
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

    private function deny(Request $request, string $area, bool $write = false)
    {
        $role = (string) $request->user()->role;
        $access = $this->roleAccess()[$role] ?? ['view' => [], 'edit' => []];
        $allowed = $write ? $access['edit'] : $access['view'];
        if (! in_array($area, $allowed, true)) {
            return response()->json(['error' => 'Your role cannot do that.'], 403);
        }

        return null;
    }

    private function roleAccess(): array
    {
        return [
            'superadmin' => [
                'view' => ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'social', 'users'],
                'edit' => ['posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'social', 'users'],
            ],
            'admin' => [
                'view' => ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'social'],
                'edit' => ['posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'social'],
            ],
            'developer' => [
                'view' => ['overview', 'posts', 'services', 'testimonials', 'portfolio'],
                'edit' => ['posts', 'portfolio'],
            ],
            'seo' => [
                'view' => ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'seo'],
                'edit' => ['posts', 'services', 'portfolio', 'seo'],
            ],
            'designer' => [
                'view' => ['overview', 'posts', 'services', 'testimonials', 'portfolio'],
                'edit' => ['services', 'portfolio'],
            ],
            'bdm' => [
                'view' => ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'contact', 'social'],
                'edit' => ['testimonials', 'contact', 'social'],
            ],
        ];
    }

    private function ensureRoleColumn(): void
    {
        $rows = DB::select("SHOW COLUMNS FROM `users` LIKE 'role'");
        $type = strtolower((string) ($rows[0]->Type ?? ''));
        if ($type !== '' && ! str_contains($type, 'enum')) {
            return;
        }

        DB::statement("ALTER TABLE `users` MODIFY `role` VARCHAR(40) NOT NULL DEFAULT 'admin'");
    }

    private function userInput(Request $request, bool $creating): array
    {
        $name = trim((string) $request->input('name', ''));
        $email = strtolower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');
        $role = trim((string) $request->input('role', 'admin'));
        $roles = array_keys($this->roleAccess());
        if ($name === '') {
            return ['error' => 'Add a name.', 'name' => '', 'email' => '', 'password' => '', 'role' => ''];
        }
        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['error' => 'Add a valid email.', 'name' => '', 'email' => '', 'password' => '', 'role' => ''];
        }
        if (! in_array($role, $roles, true)) {
            return ['error' => 'Choose a role.', 'name' => '', 'email' => '', 'password' => '', 'role' => ''];
        }
        if ($creating && strlen($password) < 8) {
            return ['error' => 'Use a password of at least 8 characters.', 'name' => '', 'email' => '', 'password' => '', 'role' => ''];
        }
        if (! $creating && $password !== '' && strlen($password) < 8) {
            return ['error' => 'Use a password of at least 8 characters.', 'name' => '', 'email' => '', 'password' => '', 'role' => ''];
        }

        return ['error' => '', 'name' => $name, 'email' => $email, 'password' => $password, 'role' => $role];
    }

    private function userRow(int $id): array
    {
        $row = DB::table('users')->where('id', $id)->first(['id', 'name', 'email', 'role', 'created_at']);

        return [
            'id' => $row->id,
            'name' => $row->name,
            'email' => $row->email,
            'role' => $row->role,
            'created_at' => $row->created_at,
        ];
    }

    private function socialAccounts(): array
    {
        try {
            $this->ensureSocialColumn();
        } catch (\Throwable) {
            return [];
        }

        $row = DB::table('seo_settings')->where('id', 1)->first();
        $decoded = json_decode($row->social_links ?? '[]', true);
        if (! is_array($decoded)) {
            return [];
        }

        $allowed = array_flip(['LinkedIn', 'Instagram', 'Facebook', 'X', 'YouTube', 'WhatsApp']);
        $accounts = [];
        foreach ($decoded as $item) {
            if (! is_array($item)) {
                continue;
            }
            $name = trim((string) ($item['name'] ?? ''));
            $url = trim((string) ($item['url'] ?? ''));
            if (! isset($allowed[$name]) || ! $this->isSocialUrl($url)) {
                continue;
            }
            $accounts[] = ['name' => $name, 'url' => $url];
            if (count($accounts) >= 8) {
                break;
            }
        }

        return $accounts;
    }

    private function cleanSocialInput($input): array
    {
        if (! is_array($input)) {
            return ['error' => 'Add a social account.', 'accounts' => []];
        }

        $allowed = array_flip(['LinkedIn', 'Instagram', 'Facebook', 'X', 'YouTube', 'WhatsApp']);
        $accounts = [];
        foreach ($input as $item) {
            if (! is_array($item)) {
                continue;
            }
            $name = trim((string) ($item['name'] ?? ''));
            $url = trim((string) ($item['url'] ?? ''));
            if ($url === '') {
                continue;
            }
            if (! isset($allowed[$name])) {
                return ['error' => 'Choose a social network from the list.', 'accounts' => []];
            }
            if (! $this->isSocialUrl($url)) {
                return ['error' => 'Each account needs a full link starting with https://', 'accounts' => []];
            }
            $accounts[] = ['name' => $name, 'url' => $url];
            if (count($accounts) >= 8) {
                break;
            }
        }

        return ['error' => '', 'accounts' => $accounts];
    }

    private function isSocialUrl(string $url): bool
    {
        if (! preg_match('#^https?://#i', $url)) {
            return false;
        }
        $host = parse_url($url, PHP_URL_HOST);

        return is_string($host) && $host !== '';
    }

    private function ensureSocialColumn(): void
    {
        $rows = DB::select("SHOW COLUMNS FROM `seo_settings` LIKE 'social_links'");
        if (count($rows) > 0) {
            return;
        }

        Schema::table('seo_settings', function (Blueprint $table) {
            $table->text('social_links')->nullable();
        });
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

    private function withAssignee(Request $request, array $data): array
    {
        if (! in_array($request->user()->role, ['superadmin', 'admin'], true)) {
            return $data;
        }
        $id = (int) $request->input('assignee_id', 0);
        $data['assignee_id'] = $id > 0 && DB::table('users')->where('id', $id)->exists() ? $id : null;

        return $data;
    }

    private function ensureAssigneeColumn(): void
    {
        $rows = DB::select("SHOW COLUMNS FROM `portfolio` LIKE 'assignee_id'");
        if (count($rows) > 0) {
            return;
        }

        Schema::table('portfolio', function (Blueprint $table) {
            $table->unsignedInteger('assignee_id')->nullable();
        });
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
            'created_at' => $row->created_at ?? null,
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
            'assignee_id' => $row->assignee_id ?? null,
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
