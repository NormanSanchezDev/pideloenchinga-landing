"use client";

import { useEffect, useState } from "react";
import { ContactInput, ContactSelect } from "@/components/landing/contact-field";
import { notifyUnknownPostalCode } from "@/components/landing/contact-toast";
import { postalCodePattern } from "@/lib/contact";
import type { LandingMessages } from "@/lib/localizable";

type Place = [state: string, municipality: string, neighborhoods: string[]];
type Lookup = { code: string; place: Place | null };

const other = "__other";

/**
 * Address of a courier: the postal code fills state and municipality and narrows the neighborhoods.
 *
 * Unknown codes, failed downloads and unlisted neighborhoods fall back to typing the data, so the
 * catalogue never blocks an application. Street and numbers appear once a neighborhood is set.
 */
export function AddressFields({ form }: { form: LandingMessages["join"]["form"] }) {
  const [code, setCode] = useState("");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [neighborhood, setNeighborhood] = useState("");
  const complete = code.length === 5;

  useEffect(() => {
    if (code.length !== 5) return;
    let stale = false;
    fetch(`/cp/${code.slice(0, 2)}.json`)
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}))
      .then((codes: Record<string, Place>) => {
        if (!stale) setLookup({ code, place: codes[code] ?? null });
      });
    return () => {
      stale = true;
    };
  }, [code]);

  const found = complete && lookup?.code === code ? lookup : null;
  const place = found?.place;
  const manual = Boolean(found && (!place || neighborhood === other));
  const hint = complete && !found ? form.searching : undefined;
  const unknown = Boolean(found && !place);

  useEffect(() => {
    if (unknown) notifyUnknownPostalCode(form);
  }, [unknown, form]);

  return (
    <>
      <ContactInput
        field="postalCode"
        label={form.fields.postalCode}
        hint={hint}
        required
        inputMode="numeric"
        autoComplete="postal-code"
        pattern={postalCodePattern}
        placeholder={form.placeholders.postalCode}
        value={code}
        onChange={(event) => {
          setCode(event.target.value.replace(/\D/g, "").slice(0, 5));
          setNeighborhood("");
        }}
      />
      {found && (
        <>
          <ContactInput key={`state-${code}`} field="state" label={form.fields.state} required readOnly={Boolean(place)} inert={Boolean(place)} placeholder={form.placeholders.state} defaultValue={place?.[0]} />
          <ContactInput key={`municipality-${code}`} field="municipality" label={form.fields.municipality} required readOnly={Boolean(place?.[1])} inert={Boolean(place?.[1])} placeholder={form.placeholders.municipality} defaultValue={place?.[1]} />
          {manual ? (
            <ContactInput field="neighborhood" label={form.fields.neighborhood} required autoComplete="address-level3" placeholder={form.placeholders.neighborhood} />
          ) : (
            <ContactSelect field="neighborhood" label={form.fields.neighborhood} required value={neighborhood} onChange={(event) => setNeighborhood(event.target.value)}>
              <option value="" disabled>{form.choose}</option>
              {place?.[2].map((name) => <option key={name} value={name}>{name}</option>)}
              <option value={other}>{form.other}</option>
            </ContactSelect>
          )}
        </>
      )}
      {found && (manual || neighborhood) && (
        <>
          <ContactInput field="street" label={form.fields.street} required autoComplete="address-line1" placeholder={form.placeholders.street} />
          <ContactInput field="exterior" label={form.fields.exterior} required placeholder={form.placeholders.exterior} />
          <ContactInput field="interior" label={`${form.fields.interior} ${form.optional}`} placeholder={form.placeholders.interior} />
        </>
      )}
    </>
  );
}
