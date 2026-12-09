import { Button } from "@/components/ui/button.jsx";
import CustomerCard from "@/components/customers/CustomerCard.jsx";
import { mockDebtProfilesResponse } from "@/data/mockDebtProfiles.js";
import { Plus } from "lucide-react";
import { useState } from "react";

export function Home() {
  const [customerFilter, setCustomerFilter] = useState("All");
  return (
    <div className="h-screen flex flex-col ">
      <div className="flex min-w-75 flex-col w-full md:max-w-1/3 md:bg-accent/40 gap-2  px-3 h-full py-2 max-[319px]:overflow-x-auto">
        {/*LOGO */}
        <div className="px-2 pb-3 border-b border-primary -mx-2">
          <span className="font-bold text-2xl text-primary font-sans">
            Open
          </span>
          <span className="font-extrabold text-2xl font-serif italic">Tab</span>
        </div>
        {/*TITLE */}
        <div className="pb-2 px-2 ">
          <h3 className="font-extrabold font-[Geist] text-3xl">Customers</h3>
        </div>

        {/*TABS */}
        <div className="flex gap-4 justify-center items-center w-full pb-1">
          <Button
            variant="outline"
            onClick={() => setCustomerFilter("All")}
            className={`px-4 ${customerFilter === "All" ? "bg-secondary" : ""}`}
          >
            All
          </Button>
          <Button
            variant="outline"
            onClick={() => setCustomerFilter("Unpaid")}
            className={`px-4 ${customerFilter === "Unpaid" ? "bg-secondary" : ""}`}
          >
            Unpaid
          </Button>
          <Button
            variant="outline"
            onClick={() => setCustomerFilter("Settled")}
            className={`px-4 ${customerFilter === "Settled" ? "bg-secondary" : ""}`}
          >
            Settled
          </Button>
        </div>
        {/*CUSTOMER LIST */}
        <div className="pb-4 flex-1 min-h-0 overflow-y-auto px-2 min-w-75">
          {mockDebtProfilesResponse.data.debtorProfiles.map((profile) => {
            return (
              <CustomerCard
                key={profile._id}
                customerName={profile.name}
                amount={profile.debtorAmountDue}
                activeTabs={
                  profile.tabs.map((tab) => tab.tabAmountDue !== 0).length
                }
                className="pb-2"
              ></CustomerCard>
            );
          })}
        </div>
        {/*NEW CUSTOMER BUTTON*/}
        <div className="flex items-center justify-center">
          <Button size="lg" className="w-full">
            <Plus />
            New Customer
          </Button>
        </div>
      </div>
    </div>
  );
}
