<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Color;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class ColorController extends Controller
{
    public function index(): View
    {
        $colors = Color::withCount('variants')->orderBy('name')->get();

        return view('admin.colors.index', compact('colors'));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:50', 'unique:colors,name'],
            'hex_code' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'status' => ['required', 'in:active,inactive'],
        ]);

        Color::create($data);

        return redirect()->route('admin.colors.index')->with('success', 'Color created.');
    }

    public function update(Request $request, Color $color): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:50', Rule::unique('colors', 'name')->ignore($color->id)],
            'hex_code' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'status' => ['required', 'in:active,inactive'],
        ]);

        $color->update($data);

        return redirect()->route('admin.colors.index')->with('success', 'Color updated.');
    }

    public function updateStatus(Request $request, Color $color): RedirectResponse
    {
        $color->update($request->validate(['status' => ['required', 'in:active,inactive']]));

        return redirect()->route('admin.colors.index')->with('success', 'Color status updated.');
    }

    public function destroy(Color $color): RedirectResponse
    {
        $color->delete();

        return redirect()->route('admin.colors.index')->with('success', 'Color deleted.');
    }
}
