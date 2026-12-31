<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Attribute;
use App\Modules\Commerce\Models\AttributeValue;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class AttributeController extends Controller
{
    public function index(): View
    {
        $variantAttributes = Attribute::with(['values' => fn ($query) => $query->withCount('variants'), 'categories'])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return view('admin.attributes.index', compact('variantAttributes'));
    }

    public function store(Request $request): RedirectResponse
    {
        Attribute::create($this->validateAttribute($request));

        return $this->done('Attribute created. Now add its values and assign it to categories.');
    }

    public function update(Request $request, Attribute $attribute): RedirectResponse
    {
        $attribute->update($this->validateAttribute($request, $attribute));

        return $this->done('Attribute updated.');
    }

    public function destroy(Attribute $attribute): RedirectResponse
    {
        if ($attribute->values()->whereHas('variants')->exists()) {
            return $this->done("{$attribute->name} is used by product variants. Set it to inactive instead.", 'error');
        }

        $attribute->delete();

        return $this->done('Attribute deleted.');
    }

    public function storeValue(Request $request, Attribute $attribute): RedirectResponse
    {
        $attribute->values()->create($this->validateValue($request, $attribute));

        return $this->done("Value added to {$attribute->name}.");
    }

    public function updateValue(Request $request, Attribute $attribute, AttributeValue $value): RedirectResponse
    {
        $value->update($this->validateValue($request, $attribute, $value));

        return $this->done('Value updated.');
    }

    public function destroyValue(Attribute $attribute, AttributeValue $value): RedirectResponse
    {
        if ($value->variants()->exists()) {
            return $this->done("{$value->value} is used by product variants. Set it to inactive instead.", 'error');
        }

        $value->delete();

        return $this->done('Value deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateAttribute(Request $request, ?Attribute $attribute = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60', Rule::unique('attributes', 'name')->ignore($attribute)],
            'input_type' => ['required', Rule::in(array_keys(Attribute::INPUT_TYPES))],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'status' => ['required', 'in:active,inactive'],
        ]);
        $data['sort_order'] = $data['sort_order'] ?? 0;

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function validateValue(Request $request, Attribute $attribute, ?AttributeValue $value = null): array
    {
        $data = $request->validate([
            'value' => ['required', 'string', 'max:50', Rule::unique('attribute_values', 'value')->where('attribute_id', $attribute->id)->ignore($value)],
            'hex_code' => [Rule::requiredIf($attribute->input_type === 'color'), 'nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'status' => ['required', 'in:active,inactive'],
        ]);
        $data['sort_order'] = $data['sort_order'] ?? 0;
        $data['hex_code'] = $attribute->input_type === 'color' ? $data['hex_code'] : null;

        return $data;
    }

    private function done(string $message, string $type = 'success'): RedirectResponse
    {
        return redirect()->route('admin.attributes.index')->with($type, $message);
    }
}
