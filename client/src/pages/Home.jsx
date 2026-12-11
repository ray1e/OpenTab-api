import { Button } from "@/components/ui/button.jsx";
import CustomerCard from "@/components/customers/CustomerCard.jsx";
import { mockDebtProfilesResponse } from "@/data/mockDebtProfiles.js";
import { Plus, Menu } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Search } from "lucide-react";
import { Field, FieldLabel } from "@/components/ui/field.jsx";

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
    <div className="h-screen flex flex-col">
      {/*TOP BAR */}
      <div className="md:bg-accent/40 pl-3 py-2 flex gap-3 items-center justify-start w-full border-b border-primary">
        {/*MENU BUTTON */}
        <Button variant="ghost" size="icon">
          <Menu className="size-5" strokeWidth={3} />
        </Button>
        {/*LOGO */}
        <div className="pl-5 pr-4 -mx-2">
          <span className="font-bold text-xl text-primary font-sans">Open</span>
          <span className="font-extrabold text-xl font-serif italic">Tab</span>
        </div>
      </div>
      <div className="h-full flex">
        {/*left-panel on desktops */}
        <div className="flex min-w-75 flex-col md:max-w-1/3 w-full md:bg-accent/40 gap-2  px-3 h-full py-2 max-[319px]:overflow-x-auto">
          {/*TITLE */}
          <div className="pb-2 px-2 pt-2 flex relative">
            <Search size={16} className="absolute bottom-1 top-5.5 left-5" />
            <Input
              id="input-button-group"
              placeholder="Search customers"
              className="h-11 rounded-full  bg-accent/90 focus-visible:ring-0 pl-8"
            />

            <Button className="absolute right-3 bottom-1 top-3.5 rounded-full">
              Search
            </Button>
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
                    profile.tabs.filter((tab) => tab.tabAmountDue !== 0).length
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
        <div className="md:flex flex-col flex-1 hidden pl-4 pr-2 min-h-0">
          {/*OVERALL CREDIT AND ACTIVE TABS CARD */}
          <div className="shrink-0 pt-2 pb-3">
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
          <div className="flex flex-col flex-1 min-h-0 ">
            <div className="flex justify-between items-center pb-3">
              {/*CUSTOMER STATS/DETAILS*/}
              <div className="flex justify-between items-center pb-2 pr-3">
                {/*NAME */}
                <span className="text-3xl font-bold">
                  {selectedCustomer.name}
                </span>
              </div>

              <div className="flex gap-7 items-center justify-center">
                {/*CUSTOMER DEBT */}
                <div className="flex flex-col items-center">
                  <span>Total Unpaid</span>
                  <span className="text-2xl text-destructive font-semibold">
                    Ksh {selectedCustomer.debtorAmountDue}
                  </span>
                </div>
                {/*ADD DEBT BUTTON */}
                <Button size="lg">
                  <Plus /> Add Debt
                </Button>
              </div>
            </div>

            {/*DEBT CARD */}
            <div className="flex flex-col flex-1 min-h-0 overflow-y-auto gap-4 pb-4 ">
              {selectedCustomer?.tabs?.map((tab) => {
                console.log(tab);
                return <DebtCard tab={tab} key={tab._id}></DebtCard>;
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
