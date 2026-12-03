<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ContentController extends Controller
{
    public function index()
    {
        $seo = DB::table('seos')->get()->groupBy('seoable_type');

        return response()->json([
            'posts' => $this->withSeo($seo, 'posts', DB::table('posts')->where('published', 1)->orderByDesc('id')->get(), 'post'),
            'services' => $this->withSeo($seo, 'services', DB::table('services')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get(), 'service'),
            'testimonials' => DB::table('testimonials')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get()->map(fn ($row) => $this->review($row))->values(),
            'portfolio' => $this->withSeo($seo, 'portfolio', DB::table('portfolio')->where('published', 1)->orderBy('sort_order')->orderBy('id')->get(), 'project'),
            'site' => $this->site(DB::table('seo_settings')->where('id', 1)->first()),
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
        $rows = DB::table('testimonials')->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($rows->map(fn ($row) => $this->review($row))->values());
    }

    public function portfolio()
    {
        $rows = DB::table('portfolio')->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($this->withSeo($this->seoRows(), 'portfolio', $rows, 'project'));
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