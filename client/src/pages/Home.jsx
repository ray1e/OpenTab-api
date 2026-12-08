import { Button } from "@/components/ui/button.jsx";
import CustomerCard from "@/components/customers/CustomerCard.jsx";
import { mockDebtProfilesResponse } from "@/data/mockDebtProfiles.js";
import { Plus } from "lucide-react";

export function Home() {
  return (
    <div className="h-screen flex flex-col ">
      <div className="flex flex-col max-w-1/3 bg-accent/80 gap-2  px-2 h-full py-2">
        {/*TITLE */}
        <div className="pb-2 px-2">
          <h3 className="font-extrabold text-3xl">Customers</h3>
        </div>

        {/*TABS */}
        <div className="flex gap-4 justify-center items-center w-full pb-1">
          <Button variant="outline">All</Button>
          <Button variant="outline">Unpaid</Button>
          <Button variant="outline">Settled</Button>
        </div>
        {/*CUSTOMER LIST */}
        <div className="pb-4 flex-1 min-h-0 overflow-y-auto px-2">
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
