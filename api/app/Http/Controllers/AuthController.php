<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');

        $user = User::query()->where('email', $email)->first();

        if (! $user || ! $this->passwordMatches($user, $password)) {
            return response()->json(['error' => 'Email or password is wrong.'], 401);
        }

        return response()->json([
            'token' => $user->createToken('dashboard')->plainTextToken,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $this->publicUser($request->user())]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        $name = trim((string) $request->input('name', ''));
        $next = (string) $request->input('password', '');
        $confirm = (string) $request->input('confirm', '');
        $current = (string) $request->input('current_password', '');

        if ($name === '') {
            return response()->json(['error' => 'Add a name.'], 422);
        }
        $update = [];
        if ($next !== '' || $current !== '' || $confirm !== '') {
            if (! $this->passwordMatches($user, $current)) {
                return response()->json(['error' => 'Current password is wrong.'], 422);
            }
            if (strlen($next) < 8) {
                return response()->json(['error' => 'Use a password of at least 8 characters.'], 422);
            }
            if ($next !== $confirm) {
                return response()->json(['error' => 'The new passwords do not match.'], 422);
            }
            $update['password_hash'] = Hash::make($next);
        }

        $update['name'] = $name;
        DB::table('users')->where('id', $user->id)->update($update);
        $user->name = $name;

        return response()->json(['ok' => true, 'user' => $this->publicUser($user)]);
    }

    public function forgot(Request $request)
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['error' => 'Add a valid email.'], 422);
        }

        $this->ensureResetTable();
        $user = User::query()->where('email', $email)->first();
        if (! $user) {
            return response()->json(['ok' => true]);
        }

        $recent = DB::table('password_resets')
            ->where('email', $email)
            ->where('created_at', '>', now()->subMinute())
            ->exists();
        if ($recent) {
            return response()->json(['ok' => true]);
        }

        $plain = bin2hex(random_bytes(32));
        DB::table('password_resets')->where('email', $email)->delete();
        DB::table('password_resets')->insert([
            'email' => $email,
            'token' => hash('sha256', $plain),
            'expires_at' => now()->addHour(),
            'created_at' => now(),
        ]);

        $link = $this->resetLink($request, $plain);
        $name = $user->name;
        try {
            Mail::raw(
                "Hello {$name},\n\nUse this link to choose a new password. It expires in 60 minutes.\n\n{$link}\n\nIf you did not ask for this, you can ignore this email.\n",
                function ($message) use ($user) {
                    $from = (string) config('mail.from.address');
                    if ($from === '' || str_ends_with($from, 'example.com')) {
                        $from = 'info@craftoweb.com';
                    }
                    $message->from($from, 'Craftoweb')->to($user->email)->subject('Reset your Craftoweb password');
                }
            );
        } catch (\Throwable $exception) {
            DB::table('password_resets')->where('email', $email)->delete();

            return response()->json(['error' => 'The reset email could not be sent. Ask a super admin to set a new password.'], 500);
        }

        return response()->json(['ok' => true]);
    }

    public function reset(Request $request)
    {
        $token = trim((string) $request->input('token', ''));
        $password = (string) $request->input('password', '');
        $confirm = (string) $request->input('confirm', '');
        if ($token === '') {
            return response()->json(['error' => 'This reset link is not valid.'], 422);
        }
        if (strlen($password) < 8) {
            return response()->json(['error' => 'Use a password of at least 8 characters.'], 422);
        }
        if ($password !== $confirm) {
            return response()->json(['error' => 'The new passwords do not match.'], 422);
        }

        $this->ensureResetTable();
        $row = DB::table('password_resets')->where('token', hash('sha256', $token))->first();
        if (! $row) {
            return response()->json(['error' => 'This reset link is not valid.'], 422);
        }
        if (strtotime((string) $row->expires_at) < time()) {
            return response()->json(['error' => 'This reset link has expired. Ask for a new one.'], 422);
        }

        $user = User::query()->where('email', $row->email)->first();
        if (! $user) {
            DB::table('password_resets')->where('email', $row->email)->delete();

            return response()->json(['error' => 'This reset link is not valid.'], 422);
        }

        DB::table('users')->where('id', $user->id)->update(['password_hash' => Hash::make($password)]);
        DB::table('password_resets')->where('email', $row->email)->delete();

        return response()->json(['ok' => true]);
    }

    private function resetLink(Request $request, string $token): string
    {
        $allowed = [
            'http://127.0.0.1:5173',
            'http://localhost:5173',
            'https://craftoweb.com',
            'https://www.craftoweb.com',
        ];
        $configured = rtrim((string) env('FRONTEND_URL', ''), '/');
        if ($configured !== '') {
            $allowed[] = $configured;
        }
        $origin = rtrim((string) $request->headers->get('Origin', ''), '/');
        $front = in_array($origin, $allowed, true)
            ? $origin
            : ($configured !== '' ? $configured : 'https://craftoweb.com');

        return $front.'/dashboard/reset?token='.$token;
    }

    private function ensureResetTable(): void
    {
        if (Schema::hasTable('password_resets')) {
            return;
        }

        Schema::create('password_resets', function (Blueprint $table) {
            $table->id();
            $table->string('email')->index();
            $table->string('token', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    private function passwordMatches(User $user, string $password): bool
    {
        $hash = (string) $user->password_hash;
        if (str_starts_with($hash, '$2a$') || str_starts_with($hash, '$2b$')) {
            $hash = '$2y$'.substr($hash, 4);
        }

        return Hash::check($password, $hash);
    }

    private function publicUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
        ];
    }
}