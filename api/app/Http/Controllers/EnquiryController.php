<?php

namespace App\Http\Controllers;

use App\Mail\EnquiryReplyMail;
use App\Models\Enquiry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class EnquiryController extends Controller
{
    // Bell ki list + unread count
    public function index()
    {
        return response()->json([
            'unread' => Enquiry::whereNull('read_at')->count(),
            'total' => Enquiry::count(),
            'items' => Enquiry::latest()->limit(min(max(request()->integer('limit', 30), 1), 200))->get()->map(fn ($e) => $this->format($e)),
        ]);
    }

    // Ek ya zyada enquiries delete karo
    public function destroyMany(Request $request)
    {
        $data = $request->validate([
            'ids' => 'required|array|min:1|max:200',
            'ids.*' => 'integer',
        ]);

        Enquiry::whereIn('id', $data['ids'])->delete();

        return response()->json([
            'unread' => Enquiry::whereNull('read_at')->count(),
        ]);
    }

    // Popup khulte hi "read" mark karo
    public function markRead(Enquiry $enquiry)
    {
        if (!$enquiry->read_at) {
            $enquiry->read_at = now();
            $enquiry->save();
        }

        return response()->json([
            'unread' => Enquiry::whereNull('read_at')->count(),
            'item' => $this->format($enquiry),
        ]);
    }

    // Customer ko reply bhejo
    public function reply(Request $request, Enquiry $enquiry)
    {
        $data = $request->validate([
            'subject' => 'required|string|max:190',
            'message' => 'required|string|max:5000',
        ]);

        try {
            Mail::to($enquiry->email)->send(
                new EnquiryReplyMail($enquiry, $data['subject'], $data['message'])
            );
        } catch (\Throwable $e) {
            report($e);
            return response()->json(['message' => 'Mail could not be sent. Check the mail settings.'], 500);
        }

        $enquiry->replied_at = now();
        if (!$enquiry->read_at) {
            $enquiry->read_at = now();
        }
        $enquiry->save();

        return response()->json([
            'unread' => Enquiry::whereNull('read_at')->count(),
            'item' => $this->format($enquiry),
        ]);
    }

    private function format(Enquiry $e): array
    {
        return [
            'id' => $e->id,
            'name' => trim($e->first . ' ' . ($e->last ?? '')),
            'first' => $e->first,
            'email' => $e->email,
            'phone' => $e->phone,
            'services' => (array) ($e->services ?? []),
            'budget' => $e->budget,
            'message' => $e->message,
            'read' => (bool) $e->read_at,
            'replied' => (bool) $e->replied_at,
            'created_at' => optional($e->created_at)->toIso8601String(),
        ];
    }
}