import {
  batch,
  cleanup,
  computed,
  context,
  effect,
  signal,
  split,
  Text,
  View,
  type JSX,
  type TextProps,
  type ViewProps,
  type ViewRef,
} from "nsh";
import { cn } from "../cn";
import { resolveRenderableChildren, wrapPrimitiveTextChildren } from "../internal/children";
import { FieldControlContext } from "../internal/field";
import { Label, type LabelProps } from "./Label";

/** Single validation issue emitted by a Standard Schema v1 validator. */
export interface StandardSchemaV1Issue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
}

/** Validation result returned by a Standard Schema v1 `~standard.validate()` call. */
export type StandardSchemaV1Result<Output = unknown> =
  | { readonly value: Output; readonly issues?: undefined }
  | { readonly issues: ReadonlyArray<StandardSchemaV1Issue> };

/** Zero-dependency structural Standard Schema v1 interface compatible with Zod, Valibot, and ArkType. */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly "~standard": {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (
      value: unknown,
    ) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>;
  };
}

/** Flat form record constraint supported by `createForm`. */
export type FormValues = Record<string, unknown>;

/** Lifecycle trigger for running form/field validation. */
export type FormValidationMode = "onSubmit" | "onBlur" | "onChange";

/** Partial map of field keys to validation error messages. */
export type FormErrors<T extends FormValues = FormValues> = Partial<
  Record<keyof T & string, string>
>;

/** Synchronous or asynchronous field-level validator callback. */
export type FormFieldValidator<Value = unknown, T extends FormValues = FormValues> = (
  value: Value,
  values: T,
) => string | undefined | null | void | Promise<string | undefined | null | void>;

/** Synchronous or asynchronous form-level validator returning partial field errors. */
export type FormValidator<T extends FormValues = FormValues> = (
  values: T,
) =>
  | FormErrors<T>
  | undefined
  | null
  | void
  | Promise<FormErrors<T> | undefined | null | void>;

/** Configuration options for `createForm()`. */
export interface CreateFormOptions<T extends FormValues = FormValues> {
  /** Initial values for all fields in `T`. */
  defaultValues: T;
  /** Optional Standard Schema v1 (`~standard`) schema for form-level validation. */
  schema?: StandardSchemaV1<T, T>;
  /** Optional plain sync/async form-level validator function. */
  validate?: FormValidator<T>;
  /** Validation trigger prior to first submission (default `"onSubmit"`). */
  mode?: FormValidationMode;
  /** Validation trigger after first submission (default `"onChange"`). */
  reValidateMode?: FormValidationMode;
}

/** Signal-driven form controller returned by `createForm()`. */
export interface FormController<T extends FormValues = FormValues> {
  /** Reactive accessor for the full form values record. */
  values: () => T;
  /** Reactive accessor for the current field error map. */
  errors: () => FormErrors<T>;
  /** Reactive accessor for per-field touched flags. */
  touched: () => Partial<Record<keyof T & string, boolean>>;
  /** Reactive accessor for per-field dirty flags (differing from `defaultValues` / reset baseline). */
  dirty: () => Partial<Record<keyof T & string, boolean>>;
  /** Reactive accessor indicating an active async validation or submit handler. */
  isSubmitting: () => boolean;
  /** Reactive accessor indicating whether the form has been submitted at least once. */
  isSubmitted: () => boolean;
  /** Reactive accessor for the total number of submit attempts since init/reset. */
  submitCount: () => number;
  /** Reactive accessor indicating whether the current error map is empty. */
  isValid: () => boolean;
  /** Reactive field value getter for `name`. */
  value: <K extends keyof T & string>(name: K) => T[K];
  /** Update field `name` to `value` and revalidate according to active mode. */
  setValue: <K extends keyof T & string>(name: K, value: T[K]) => void;
  /** Mark field `name` touched and revalidate according to active mode. */
  blur: <K extends keyof T & string>(name: K) => void;
  /** Reactive field error message getter for `name`. */
  error: <K extends keyof T & string>(name: K) => string | undefined;
  /** Manually assign an error message for field `name`. */
  setError: <K extends keyof T & string>(name: K, message: string) => void;
  /** Clear errors for `name`, or all fields when `name` is omitted. */
  clearErrors: (name?: keyof T & string) => void;
  /** Run validation for `name`, or the entire form when `name` is omitted. */
  validate: (name?: keyof T & string) => Promise<boolean>;
  /** Create a submit press handler that validates first, then invokes `onValid` or `onInvalid`. */
  handleSubmit: (
    onValid: (values: T) => void | Promise<void>,
    onInvalid?: (errors: FormErrors<T>) => void | Promise<void>,
  ) => () => Promise<void>;
  /** Reset values (to `nextValues` or `defaultValues`), errors, touched, dirty, and submit state. */
  reset: (nextValues?: T) => void;
}

/** Reactive field bindings passed to `<FormField render={(field) => ...}>`. */
export interface FormFieldRenderState<
  T extends FormValues = FormValues,
  K extends keyof T & string = keyof T & string,
> {
  name: K;
  value: () => T[K];
  onChange: (value: T[K]) => void;
  onBlur: () => void;
  error: () => string | undefined;
  invalid: () => boolean;
  touched: () => boolean;
  dirty: () => boolean;
  describedByRef: () => ViewRef | null;
}

/** Context value returned by `useFormField()` inside `<FormField>`. */
export interface FormFieldContextValue<
  T extends FormValues = FormValues,
  K extends keyof T & string = keyof T & string,
> extends FormFieldRenderState<T, K> {
  form: FormController<T>;
}

export interface FormProps<T extends FormValues = FormValues> extends ViewProps {
  /** Form controller returned by `createForm()`. */
  form: FormController<T>;
}

export interface FormFieldProps<
  T extends FormValues = FormValues,
  K extends keyof T & string = keyof T & string,
> {
  /** Field key within `T`. */
  name: K;
  /** Optional explicit form controller; defaults to the enclosing `<Form>` context. */
  form?: FormController<T>;
  /** Optional sync or async field-level validator registered on mount and cleaned up on unmount. */
  validate?: FormFieldValidator<T[K], T>;
  /** Render callback receiving reactive field bindings and `describedByRef`. */
  render: (field: FormFieldRenderState<T, K>) => JSX.Element;
}

export interface FormItemProps extends ViewProps {
  /** Optional invalid override when used without or alongside `FormField`. */
  invalid?: boolean;
}

export interface FormLabelProps extends LabelProps {
  /** Optional invalid override; defaults to enclosing `FormItem` / `FormField` invalid state. */
  invalid?: boolean;
}

export interface FormControlProps extends ViewProps {}

export interface FormDescriptionProps extends TextProps {}

export interface FormMessageProps extends ViewProps {}

interface InternalFormFieldContext extends FormFieldContextValue<FormValues, string> {
  setDescriptionRef: (node: ViewRef | undefined) => void;
  setErrorRef: (node: ViewRef | undefined) => void;
}

interface FormItemContextValue {
  invalid: () => boolean;
  describedBy: () => ViewRef | null;
  setDescriptionRef: (node: ViewRef | undefined) => void;
  setErrorRef: (node: ViewRef | undefined) => void;
}

interface FormInternals<T extends FormValues> {
  registerFieldValidator: (
    name: string,
    validator: FormFieldValidator<unknown, T>,
  ) => void;
  unregisterFieldValidator: (
    name: string,
    validator: FormFieldValidator<unknown, T>,
  ) => void;
}

const FORM_INTERNALS = new WeakMap<FormController<FormValues>, FormInternals<FormValues>>();

const FormContext = context<FormController<FormValues> | undefined>(undefined);
const FormFieldContext = context<InternalFormFieldContext | undefined>(undefined);
const FormItemContext = context<FormItemContextValue | undefined>(undefined);

const FORM_MESSAGE_TEXT_CLASSES = "text-xs font-bold leading-snug text-destructive";

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

function normalizeMessage(message: unknown): string | undefined {
  if (typeof message !== "string") {
    return undefined;
  }
  const trimmed = message.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function collectSchemaErrors<T extends FormValues>(
  result: StandardSchemaV1Result<T> | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!result || !("issues" in result) || !result.issues) {
    return out;
  }
  for (const issue of result.issues) {
    const seg = issue.path?.[0];
    if (seg === undefined) {
      continue;
    }
    const key =
      typeof seg === "object" && seg !== null && "key" in seg
        ? String(seg.key)
        : String(seg);
    const msg = normalizeMessage(issue.message);
    if (key && msg && !(key in out)) {
      out[key] = msg;
    }
  }
  return out;
}

function collectFormErrors<T extends FormValues>(
  result: FormErrors<T> | undefined | null | void,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!result || typeof result !== "object") {
    return out;
  }
  for (const [key, rawMsg] of Object.entries(result)) {
    const msg = normalizeMessage(rawMsg);
    if (msg) {
      out[key] = msg;
    }
  }
  return out;
}

/**
 * Create a signal-driven form controller supporting flat record models, sync/async
 * Standard Schema v1 (`~standard`) and plain validator functions, field-level validators,
 * monotonic stale-async guards, and `onSubmit` / `onBlur` / `onChange` lifecycle modes.
 */
export function createForm<T extends FormValues>(
  options: CreateFormOptions<T>,
): FormController<T> {
  const initialDefaults = { ...options.defaultValues };
  const mode: FormValidationMode = options.mode ?? "onSubmit";
  const reValidateMode: FormValidationMode = options.reValidateMode ?? "onChange";

  const baselineValues = signal<T>({ ...initialDefaults });
  const values = signal<T>({ ...initialDefaults });
  const errors = signal<FormErrors<T>>({});
  const touched = signal<Partial<Record<keyof T & string, boolean>>>({});
  const isSubmitting = signal(false);
  const isSubmitted = signal(false);
  const submitCount = signal(0);

  const dirty = computed<Partial<Record<keyof T & string, boolean>>>(() => {
    const current = values();
    const base = baselineValues();
    const next: Partial<Record<keyof T & string, boolean>> = {};
    const keys = new Set([...Object.keys(base), ...Object.keys(current)]);
    for (const key of keys) {
      if (!Object.is(current[key], base[key])) {
        next[key as keyof T & string] = true;
      }
    }
    return next;
  });

  const isValid = computed(() => Object.keys(errors()).length === 0);

  let nextSeq = 0;
  let formSeq = 0;
  const fieldSeq = new Map<string, number>();
  let resetCount = 0;
  let submitSeq = 0;

  const fieldValidators = new Map<string, FormFieldValidator<unknown, T>>();

  const activeValidationMode = (): FormValidationMode =>
    isSubmitted() ? reValidateMode : mode;

  const validate = (targetName?: keyof T & string): Promise<boolean> => {
    const seq = ++nextSeq;
    const startResetCount = resetCount;
    if (targetName !== undefined) {
      fieldSeq.set(targetName, seq);
    } else {
      formSeq = seq;
    }

    const snapshot = { ...values() };
    const schemaRes = options.schema
      ? options.schema["~standard"].validate(snapshot)
      : undefined;
    const formRes = options.validate ? options.validate(snapshot) : undefined;

    const fieldEntries: Array<[string, unknown]> = [];
    if (targetName !== undefined) {
      const fv = fieldValidators.get(targetName);
      if (fv) {
        fieldEntries.push([targetName, fv(snapshot[targetName], snapshot)]);
      }
    } else {
      for (const [key, fv] of fieldValidators.entries()) {
        fieldEntries.push([key, fv(snapshot[key], snapshot)]);
      }
    }

    const applyResults = (
      resolvedSchema: StandardSchemaV1Result<T> | undefined,
      resolvedForm: FormErrors<T> | undefined | null | void,
      resolvedFields: ReadonlyArray<readonly [string, unknown]>,
    ): boolean => {
      if (resetCount !== startResetCount) {
        return false;
      }

      const schemaErrors = collectSchemaErrors(resolvedSchema);
      const formErrors = collectFormErrors(resolvedForm);
      const fieldErrorMap: Record<string, string> = {};
      for (const [key, rawMsg] of resolvedFields) {
        const msg = normalizeMessage(rawMsg);
        if (msg) {
          fieldErrorMap[key] = msg;
        }
      }

      if (targetName !== undefined) {
        if (fieldSeq.get(targetName) !== seq || formSeq > seq) {
          return false;
        }
        const resolvedMsg =
          schemaErrors[targetName] ??
          formErrors[targetName] ??
          fieldErrorMap[targetName];
        const nextErrors: Record<string, string | undefined> = { ...errors() };
        if (resolvedMsg) {
          nextErrors[targetName] = resolvedMsg;
        } else {
          delete nextErrors[targetName];
        }
        errors.set(nextErrors as FormErrors<T>);
        return !resolvedMsg;
      }

      if (formSeq !== seq) {
        return false;
      }

      const prevErrors = errors() as Record<string, string | undefined>;
      const merged: Record<string, string> = {};
      const candidateKeys = new Set([
        ...Object.keys(schemaErrors),
        ...Object.keys(formErrors),
        ...Object.keys(fieldErrorMap),
        ...Object.keys(prevErrors),
      ]);

      for (const key of candidateKeys) {
        if ((fieldSeq.get(key) ?? 0) > seq) {
          const existing = prevErrors[key];
          if (existing) {
            merged[key] = existing;
          }
          continue;
        }
        const msg = schemaErrors[key] ?? formErrors[key] ?? fieldErrorMap[key];
        if (msg) {
          merged[key] = msg;
        }
      }

      errors.set(merged as FormErrors<T>);
      return Object.keys(merged).length === 0;
    };

    const hasAsync =
      isPromiseLike(schemaRes) ||
      isPromiseLike(formRes) ||
      fieldEntries.some(([, res]) => isPromiseLike(res));

    if (!hasAsync) {
      const valid = applyResults(
        schemaRes as StandardSchemaV1Result<T> | undefined,
        formRes as FormErrors<T> | undefined | null | void,
        fieldEntries,
      );
      return Promise.resolve(valid);
    }

    return Promise.all([
      Promise.resolve(schemaRes),
      Promise.resolve(formRes),
      Promise.all(
        fieldEntries.map(async ([key, res]) => [key, await res] as const),
      ),
    ]).then(([resolvedSchema, resolvedForm, resolvedFields]) =>
      applyResults(
        resolvedSchema as StandardSchemaV1Result<T> | undefined,
        resolvedForm as FormErrors<T> | undefined | null | void,
        resolvedFields,
      ),
    );
  };

  const setValue = <K extends keyof T & string>(name: K, nextValue: T[K]): void => {
    values.set({ ...values(), [name]: nextValue });
    if (activeValidationMode() === "onChange") {
      void validate(name);
    }
  };

  const blur = <K extends keyof T & string>(name: K): void => {
    if (!touched()[name]) {
      touched.set({ ...touched(), [name]: true });
    }
    if (activeValidationMode() === "onBlur") {
      void validate(name);
    }
  };

  const setError = <K extends keyof T & string>(name: K, message: string): void => {
    fieldSeq.set(name, ++nextSeq);
    const normalized = normalizeMessage(message);
    const nextErrors: Record<string, string | undefined> = { ...errors() };
    if (normalized) {
      nextErrors[name] = normalized;
    } else {
      delete nextErrors[name];
    }
    errors.set(nextErrors as FormErrors<T>);
  };

  const clearErrors = (name?: keyof T & string): void => {
    if (name !== undefined) {
      fieldSeq.set(name, ++nextSeq);
      const nextErrors: Record<string, string | undefined> = { ...errors() };
      delete nextErrors[name];
      errors.set(nextErrors as FormErrors<T>);
      return;
    }
    formSeq = ++nextSeq;
    errors.set({});
  };

  const handleSubmit = (
    onValid: (submittedValues: T) => void | Promise<void>,
    onInvalid?: (submittedErrors: FormErrors<T>) => void | Promise<void>,
  ): (() => Promise<void>) => {
    return async () => {
      const mySubmitSeq = ++submitSeq;
      const myResetCount = resetCount;
      isSubmitting.set(true);
      isSubmitted.set(true);
      submitCount.update((c) => c + 1);
      try {
        const valid = await validate();
        if (resetCount !== myResetCount) {
          return;
        }
        if (valid) {
          await onValid({ ...values() });
        } else {
          await onInvalid?.({ ...errors() });
        }
      } finally {
        if (submitSeq === mySubmitSeq) {
          isSubmitting.set(false);
        }
      }
    };
  };

  const reset = (nextValues?: T): void => {
    const target = { ...(nextValues ?? initialDefaults) } as T;
    formSeq = ++nextSeq;
    resetCount += 1;
    batch(() => {
      baselineValues.set(target);
      values.set({ ...target });
      errors.set({});
      touched.set({});
      isSubmitted.set(false);
      submitCount.set(0);
      isSubmitting.set(false);
    });
  };

  const controller: FormController<T> = {
    values: () => values(),
    errors: () => errors(),
    touched: () => touched(),
    dirty: () => dirty(),
    isSubmitting: () => isSubmitting(),
    isSubmitted: () => isSubmitted(),
    submitCount: () => submitCount(),
    isValid: () => isValid(),
    value: <K extends keyof T & string>(name: K) => values()[name],
    setValue,
    blur,
    error: <K extends keyof T & string>(name: K) => errors()[name],
    setError,
    clearErrors,
    validate,
    handleSubmit,
    reset,
  };

  FORM_INTERNALS.set(controller as unknown as FormController<FormValues>, {
    registerFieldValidator: (name, validator) => {
      fieldValidators.set(name, validator as FormFieldValidator<unknown, T>);
    },
    unregisterFieldValidator: (name, validator) => {
      if (fieldValidators.get(name) === validator) {
        fieldValidators.delete(name);
      }
    },
  });

  return controller;
}

/** Read the enclosing `FormField` context; throws when called outside `<FormField>`. */
export function useFormField<
  T extends FormValues = FormValues,
  K extends keyof T & string = keyof T & string,
>(): FormFieldContextValue<T, K> {
  const ctx = FormFieldContext();
  if (!ctx) {
    throw new Error("useFormField must be used within a FormField.");
  }
  return ctx as unknown as FormFieldContextValue<T, K>;
}

/** Root form container providing `FormController` context to nested `<FormField>` elements. */
export function Form<T extends FormValues = FormValues>(props: FormProps<T>) {
  const [own, rest] = split(props, ["form", "class", "children"]);

  return (
    <FormContext.Provider value={own.form as unknown as FormController<FormValues>}>
      <View {...rest} class={cn("flex w-full flex-col gap-6", own.class)}>
        {own.children}
      </View>
    </FormContext.Provider>
  );
}

/**
 * Field binding wrapper connecting a `FormController` key (`name`) to `FormFieldContext`,
 * registering optional field-level validation with automatic `cleanup()`, and invoking `render(field)`.
 */
export function FormField<
  T extends FormValues = FormValues,
  K extends keyof T & string = keyof T & string,
>(props: FormFieldProps<T, K>): JSX.Element {
  const controller = (props.form ?? FormContext()) as FormController<T> | undefined;
  if (!controller) {
    throw new Error("FormField must be used within a Form or receive a form prop.");
  }

  const name = props.name;
  const internals = FORM_INTERNALS.get(
    controller as unknown as FormController<FormValues>,
  );

  if (props.validate && internals) {
    const validator = props.validate as FormFieldValidator<unknown, FormValues>;
    internals.registerFieldValidator(name, validator);
    cleanup(() => {
      internals.unregisterFieldValidator(name, validator);
    });
  }

  const descriptionRef = signal<ViewRef | undefined>(undefined);
  const errorRef = signal<ViewRef | undefined>(undefined);
  const describedByRef = (): ViewRef | null => errorRef() ?? descriptionRef() ?? null;

  const fieldState: FormFieldRenderState<T, K> = {
    name,
    value: () => controller.value(name),
    onChange: (nextValue: T[K]) => controller.setValue(name, nextValue),
    onBlur: () => controller.blur(name),
    error: () => controller.error(name),
    invalid: () => Boolean(controller.error(name)),
    touched: () => Boolean(controller.touched()[name]),
    dirty: () => Boolean(controller.dirty()[name]),
    describedByRef,
  };

  const contextValue: InternalFormFieldContext = {
    ...(fieldState as unknown as FormFieldRenderState<FormValues, string>),
    form: controller as unknown as FormController<FormValues>,
    setDescriptionRef: (node) => descriptionRef.set(node),
    setErrorRef: (node) => errorRef.set(node),
  };

  return (
    <FormFieldContext.Provider value={contextValue}>
      {props.render(fieldState)}
    </FormFieldContext.Provider>
  );
}

/**
 * Field layout container managing `descriptionRef` and `errorRef` signals so `describedBy`
 * switches dynamically from `FormDescription` to `FormMessage` when an error is active.
 */
export function FormItem(props: FormItemProps) {
  const [own, rest] = split(props, [
    "invalid",
    "role",
    "accessibilityState",
    "accessibilityDescribedBy",
    "class",
    "children",
  ]);

  const fieldCtx = FormFieldContext();
  const localDescriptionRef = signal<ViewRef | undefined>(undefined);
  const localErrorRef = signal<ViewRef | undefined>(undefined);

  const setDescriptionRef = (node: ViewRef | undefined) => {
    if (fieldCtx) {
      fieldCtx.setDescriptionRef(node);
    } else {
      localDescriptionRef.set(node);
    }
  };

  const setErrorRef = (node: ViewRef | undefined) => {
    if (fieldCtx) {
      fieldCtx.setErrorRef(node);
    } else {
      localErrorRef.set(node);
    }
  };

  const isInvalid = () =>
    own.invalid !== undefined ? own.invalid : (fieldCtx?.invalid() ?? false);

  const describedBy = (): ViewRef | null => {
    if (own.accessibilityDescribedBy !== undefined) {
      return own.accessibilityDescribedBy;
    }
    if (fieldCtx) {
      return fieldCtx.describedByRef();
    }
    return localErrorRef() ?? localDescriptionRef() ?? null;
  };

  return (
    <FormItemContext.Provider
      value={{
        invalid: isInvalid,
        describedBy,
        setDescriptionRef,
        setErrorRef,
      }}
    >
      <View
        role={own.role ?? "group"}
        {...rest}
        accessibilityState={
          own.invalid !== undefined || fieldCtx !== undefined
            ? { invalid: isInvalid(), ...own.accessibilityState }
            : own.accessibilityState
        }
        accessibilityDescribedBy={describedBy()}
        class={cn("flex w-full flex-col gap-2", own.class)}
      >
        {own.children}
      </View>
    </FormItemContext.Provider>
  );
}

/** Form label wrapping `Label` with `text-destructive` styling when invalid. */
export function FormLabel(props: FormLabelProps) {
  const [own, rest] = split(props, ["invalid", "class", "children"]);
  const itemCtx = FormItemContext();
  const fieldCtx = FormFieldContext();
  const isInvalid = () =>
    own.invalid ?? itemCtx?.invalid() ?? fieldCtx?.invalid() ?? false;

  return (
    <Label
      {...rest}
      class={cn("leading-snug", isInvalid() && "text-destructive", own.class)}
    >
      {own.children}
    </Label>
  );
}

/**
 * Control wrapper providing `FieldControlContext` (`invalid`, `describedBy`) so nested
 * `Input`, `Textarea`, `Checkbox`, `Select`, `Switch`, and `RadioGroup` inherit error
 * styling and `accessibilityDescribedBy` without manual prop drilling.
 */
export function FormControl(props: FormControlProps) {
  const [own, rest] = split(props, ["accessibilityDescribedBy", "class", "children"]);
  const itemCtx = FormItemContext();
  const fieldCtx = FormFieldContext();

  const isInvalid = () => itemCtx?.invalid() ?? fieldCtx?.invalid() ?? false;
  const describedBy = () =>
    own.accessibilityDescribedBy !== undefined
      ? own.accessibilityDescribedBy
      : (itemCtx?.describedBy() ?? fieldCtx?.describedByRef() ?? null);

  return (
    <FieldControlContext.Provider
      value={{
        invalid: isInvalid,
        describedBy,
      }}
    >
      <View {...rest} class={cn(own.class)}>
        {own.children}
      </View>
    </FieldControlContext.Provider>
  );
}

/** Helper description text inside `FormItem` that registers itself for `accessibilityDescribedBy`. */
export function FormDescription(props: FormDescriptionProps) {
  const [own, rest] = split(props, ["ref", "class", "children"]);
  const itemCtx = FormItemContext();

  cleanup(() => {
    itemCtx?.setDescriptionRef(undefined);
  });

  return (
    <Text
      {...rest}
      ref={(node: ViewRef) => {
        itemCtx?.setDescriptionRef(node);
        if (typeof own.ref === "function") {
          own.ref(node);
        }
      }}
      class={cn(
        "text-sm font-medium leading-normal text-foreground opacity-80",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/**
 * Accessible validation alert (`role="alert"`, `accessibilityLiveRegion="polite"`) displaying
 * the field's error or explicit `children`. Renders `null` and clears `errorRef` when empty.
 */
export function FormMessage(props: FormMessageProps): JSX.Element {
  const [own, rest] = split(props, ["ref", "class", "children"]);
  const itemCtx = FormItemContext();
  const fieldCtx = FormFieldContext();

  const resolvedChildren = () => resolveRenderableChildren(own.children);
  const errorMessage = () => normalizeMessage(fieldCtx?.error());
  const hasContent = () =>
    resolvedChildren() !== null || errorMessage() !== undefined;

  cleanup(() => {
    itemCtx?.setErrorRef(undefined);
  });

  effect(() => {
    if (!hasContent()) {
      itemCtx?.setErrorRef(undefined);
    }
  });

  return () => {
    const customChildren = resolvedChildren();
    const message = errorMessage();

    if (customChildren === null && message === undefined) {
      return null;
    }

    return (
      <View
        role="alert"
        accessibilityLiveRegion="polite"
        {...rest}
        ref={(node: ViewRef) => {
          itemCtx?.setErrorRef(node);
          if (typeof own.ref === "function") {
            own.ref(node);
          }
        }}
        class={cn("flex flex-col gap-1", own.class)}
      >
        {customChildren !== null ? (
          wrapPrimitiveTextChildren(customChildren, FORM_MESSAGE_TEXT_CLASSES)
        ) : (
          <Text class={FORM_MESSAGE_TEXT_CLASSES}>{message}</Text>
        )}
      </View>
    );
  };
}
