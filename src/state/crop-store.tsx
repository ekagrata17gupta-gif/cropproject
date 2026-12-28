import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { DEMO_ALERTS, DEMO_FIELDS, fieldCode, type Alert, type Field } from "@/lib/demo-data";

export type NewFieldInput = Pick<
  Field,
  "farmerName" | "phone" | "village" | "district" | "crop" | "areaAcres" | "boundary" | "boundaryApproximate"
>;

interface CropStore {
  fields: Field[];
  alerts: Alert[];
  addField: (input: NewFieldInput) => Field;
  setReviewed: (alertId: string, reviewed: boolean) => void;
}

const Ctx = createContext<CropStore | null>(null);

export function CropStoreProvider({ children }: { children: ReactNode }) {
  const [fields, setFields] = useState<Field[]>(DEMO_FIELDS);
  const [alerts, setAlerts] = useState<Alert[]>(DEMO_ALERTS);

  const addField = useCallback(
    (input: NewFieldInput): Field => {
      const key = (f: { farmerName: string; phone: string }) =>
        `${f.farmerName.trim().toLowerCase()}|${f.phone.replace(/\D/g, "")}`;
      const existing = fields.find((f) => key(f) === key(input));
      const farmerCount = new Set(fields.map((f) => f.farmerId)).size;
      const field: Field = {
        ...input,
        id: fieldCode(fields.length + 1),
        farmerId: existing?.farmerId ?? `F-${String(farmerCount + 1).padStart(3, "0")}`,
        registeredOn: new Date().toISOString().slice(0, 10),
        observations: [],
        status: "pending",
      };
      setFields((prev) => [...prev, field]);
      return field;
    },
    [fields],
  );

  const setReviewed = useCallback((alertId: string, reviewed: boolean) => {
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== alertId) return a;
        const { reviewedAt: _omit, ...rest } = a;
        return reviewed ? { ...rest, reviewedAt: new Date().toISOString().slice(0, 10) } : rest;
      }),
    );
  }, []);

  const value = useMemo(() => ({ fields, alerts, addField, setReviewed }), [fields, alerts, addField, setReviewed]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCropStore(): CropStore {
  const store = useContext(Ctx);
  if (!store) throw new Error("useCropStore must be used inside CropStoreProvider");
  return store;
}
