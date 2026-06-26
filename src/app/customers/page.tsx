import { Suspense } from "react";
import CustomersContent from "./customers-content";

export default function CustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-muted-foreground">加载中...</div>
      }
    >
      <CustomersContent />
    </Suspense>
  );
}
