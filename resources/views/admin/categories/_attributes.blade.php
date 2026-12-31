{{-- Which attributes products in this category vary by. --}}
<details class="w-full text-xs">
    <summary class="cursor-pointer text-gray-500 dark:text-gray-400">
        Attributes:
        @if ($category->productAttributes->isNotEmpty())
            {{ $category->productAttributes->pluck('name')->implode(', ') }}
        @else
            {{ $category->parent_id ? 'same as parent' : 'none' }}
        @endif
    </summary>
    <form method="POST" action="{{ route('admin.categories.updateAttributes', $category) }}" class="mt-2 flex flex-wrap items-center gap-3">
        @csrf
        @method('PATCH')
        @foreach ($variantAttributes as $attribute)
            <label class="inline-flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                <input type="checkbox" name="attribute_ids[]" value="{{ $attribute->id }}" @checked($category->productAttributes->contains($attribute))>
                {{ $attribute->name }}
            </label>
        @endforeach
        <button type="submit" class="font-semibold uppercase text-brand-500 cursor-pointer">Save</button>
    </form>
</details>
