import { Button } from "@/components/ui/button.jsx";
import CustomerCard from "@/components/customers/CustomerCard.jsx";
import { mockDebtProfilesResponse } from "@/data/mockDebtProfiles.js";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import DebtCard from "@/components/customers/DebtCard.jsx";

export function Home() {
  const [customerFilter, setCustomerFilter] = useState("All");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");

  const selectedCustomer =
    selectedCustomerId &&
    mockDebtProfilesResponse.data.debtorProfiles.find(
      (profile) => profile._id === selectedCustomerId,
    );
  console.log(selectedCustomer);
  return (
    <div className="h-screen ">
      <div className="h-full flex">
        {/*left-panel on desktops */}
        <div className="flex min-w-75 flex-col md:max-w-1/3 w-full md:bg-accent/40 gap-2  px-3 h-full py-2 max-[319px]:overflow-x-auto">
          {/*LOGO */}
          <div className="px-2 pb-3 border-b border-primary -mx-2">
            <span className="font-bold text-2xl text-primary font-sans">
              Open
            </span>
            <span className="font-extrabold text-2xl font-serif italic">
              Tab
            </span>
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
                  onSelect={() => setSelectedCustomerId(profile._id)}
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
        {/*right panel on desktop */}
        <div className="flex flex-col flex-1 hidden md:block pl-4 pr-2">
          {/*OVERALL CREDIT AND ACTIVE TABS CARD */}
          <div className=" pt-12 pb-3">
            <Card className="bg-destructive text-destructive-foreground">
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2">
                  {/*OUTSTANDING DEBT */}
                  <div className="flex flex-col pl-5">
                    <span className="text-base text-destructive-foreground/80">
                      Total outstanding debt
                    </span>
                    <span className="text-3xl font-medium tracking-wider ">
                      Ksh 45,600
                    </span>
                  </div>
                  {/*ACTIVE TABS */}
                  <div className="flex flex-col items-center justify-center pr-8">
                    <span className="text-base text-destructive-foreground/80">
                      Active debts
                    </span>
                    <span className="text-3xl font-medium tracking-wider">
                      24
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          {/*SELECTED CUSTOMER INFO */}
          <div>
            {/*CUSTOMER STATS/DETAILS*/}
            <div className="flex justify-between items-center pb-2">
              {/*NAME */}
              <span className="text-3xl font-bold">
                {selectedCustomer.name}
              </span>
              {/*CUSTOMER DEBT */}
              <div className="flex flex-col items-center">
                <span>Total Unpaid</span>
                <span className="text-2xl text-destructive font-semibold">
                  Ksh {selectedCustomer.debtorAmountDue}
                </span>
              </div>
            </div>
            {/*DEBT CARD */}
            <div>
              <div className="pb-4">
                <DebtCard></DebtCard>
              </div>
              <div className="pb-2">
                <DebtCard></DebtCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
