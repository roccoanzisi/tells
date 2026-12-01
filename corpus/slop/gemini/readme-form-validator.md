# FormGuard

A zero-dependency, TypeScript-first form validation library designed for clarity, composability, and predictable error messages.

## Why FormGuard?

- **Tiny footprint**: Less than 2 KB gzipped with zero external dependencies.
- **Type-safe schemas**: Full TypeScript inference for validated output objects.
- **Sync & Async rules**: Validate email uniqueness or coupon codes seamlessly alongside synchronous checks.
- **Framework-agnostic**: Works with React, Vue, Svelte, or plain vanilla JS.

## Installation

```bash
npm install formguard
```

## Quick Start

```typescript
import { object, string, number } from "formguard";

const userSchema = object({
  name: string().min(2, "Name must be at least 2 characters"),
  email: string().email("Please enter a valid email address"),
  age: number().min(18, "You must be 18 or older").optional(),
});

const result = userSchema.safeParse({
  name: "Ana",
  email: "ana@example.com",
  age: 24,
});

if (!result.success) {
  console.log(result.errors);
} else {
  console.log(result.data);
}
```

## Built-in Validators

- `string()`: `.min()`, `.max()`, `.email()`, `.url()`, `.regex()`, `.trim()`
- `number()`: `.min()`, `.max()`, `.int()`, `.positive()`
- `boolean()`: `.isTrue()`
- `array(schema)`: `.min()`, `.max()`, `.nonEmpty()`
- `object(shape)`: `.strict()`, `.partial()`

## Custom Refinements

```typescript
const passwordSchema = string().refine(
  (val) => /[A-Z]/.test(val) && /\d/.test(val),
  "Password must include an uppercase letter and a number"
);
```

## License

MIT
