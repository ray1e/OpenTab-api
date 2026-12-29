import { Button } from "@/components/ui/button.jsx";
import CustomerCard from "@/components/customers/CustomerCard.jsx";
import { mockDebtProfilesResponse } from "@/data/mockDebtProfiles.js";
import { Plus, Menu } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Search } from "lucide-react";
import { Field, FieldLabel } from "@/components/ui/field.jsx";
import { cn } from "cn";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import DebtCard from "@/components/customers/DebtCard.jsx";
import Tab from "@/components/customers/Tab.jsx";
import AddCustomerModal from "@/components/customers/AddCustomerModal.jsx";
import AddDebtModal from "@/components/customers/AddDebtModal.jsx";
import {
  useGetAllDebtorsQuery,
  useGetDebtorTabsQuery,
  useGetOneDebtorQuery,
} from "@/openTabApi.js";
import CustomerCardSkeleton from "@/components/customers/CustomerCardSkeleton.jsx";
import DebtorInfoSkeleton from "@/components/customers/DebtorInfoSkeleton.jsx";
import DebtorCardSkeleton from "@/components/customers/DebtorCardSkeleton.jsx";
import { formatCurrency } from "@/utils/formatCurrency.js";
import EditItemModal from "@/components/customers/EditItemModal.jsx";
import PayItemModal from "@/components/customers/PayItemModal.jsx";

export function Home() {
  const [customerFilter, setCustomerFilter] = useState("All");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerSortMethod, setCustomerSetMethod] =
    useState("recent activity");
  const [addCustomerSelected, setAddCustomerSelected] = useState(false);
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [editItemModalOpen, setEditItemModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState({});
  const [selectedTab, setSelectedTab] = useState({});
  const [payItemModalOpen, setPayItemModalOpen] = useState(false);
  const [payItemIds, setPayItemIds] = useState([]);

  const { data: getDebtorListResponse, isLoading: isGetAllDebtorsLoading } =
    useGetAllDebtorsQuery();
  const debtorList = getDebtorListResponse?.debtorProfiles ?? [];

  const { data: debtorTabsResponse, isFetching: isGetDebtorTabsFetching } =
    useGetDebtorTabsQuery(selectedCustomerId, { skip: !selectedCustomerId });
  const debtorTabs = debtorTabsResponse ?? [];

  const { data: debtorProfileResponse, isFetching: isGetOneDebtorFetching } =
    useGetOneDebtorQuery(selectedCustomerId, { skip: !selectedCustomerId });
  const debtorProfile = debtorProfileResponse?.debtor ?? [];

  const items = [
    { label: "Recent Activity", value: "recent activity" },
    { label: "Customer: A-Z", value: "Customer: A-Z" },
    { label: "Unpaid debts: High to Low", value: "unpaid debts: High to Low" },
    { label: "Unpaid debts: Low to High", value: "unpaid debts: Low to High" },
    { label: "Balance: High to Low", value: "balance: High to Low" },
    { label: "Balance: Low to High", value: "balance: Low to High" },
  ];

  const handleTabClick = (label) => setCustomerFilter(label);

  return (
    <div className="h-dvh flex flex-col overflow-hidden">
      {/*BACKDROP BLUR z-50*/}
      {addCustomerSelected && (
        <div className="fixed inset-0 bg-black/10 backdrop-blur-xs z-50 flex items-center justify-center">
          <AddCustomerModal
            onClose={() => setAddCustomerSelected(false)}
            onDebtorCreated={setSelectedCustomerId}
          />
        </div>
      )}

      {debtModalOpen && (
        <div className="fixed inset-0 backdrop-blur-xs bg-black/10 z-50 flex items-center justify-center">
          <AddDebtModal
            onClose={() => setDebtModalOpen(false)}
            debtorName={debtorProfile?.name}
            debtorId={selectedCustomerId}
          />
        </div>
      )}

      {editItemModalOpen && (
        <div className="flex items-center justify-center">
          <EditItemModal
            open={editItemModalOpen}
            onClose={() => setEditItemModalOpen(false)}
            onOpenChange={setEditItemModalOpen}
            selectedItem={selectedItem}
            selectedTab={selectedTab}
          />
        </div>
      )}

      {payItemModalOpen && (
        <div className="flex items-center justify-center">
          <PayItemModal
            open={payItemModalOpen}
            onOpenChange={setPayItemModalOpen}
            onClose={() => setPayItemModalOpen(false)}
          />
        </div>
      )}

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

      <div className="min-h-0 flex flex-1 overflow-x-auto">
        {/*left-panel  */}
        <div
          className={cn(
            selectedCustomerId ? "hidden md:flex" : "flex",
            " min-w-75 md:flex flex-col md:max-w-1/3 w-full md:bg-accent/40 gap-2  px-3 h-full py-2 max-[319px]:overflow-x-auto",
          )}
        >
          {/* <div className="md:hidden bg-destructive w-screen left-1/2 -translate-x-1/2 relative  max-md:h-10 flex flex-col justify-center items-center ">
            <div className="flex justify-center items-center gap-2">
              <span className="text-destructive-foreground/70 text-sm">
                Total outstanding debt:
              </span>
              <span className="text-destructive-foreground text-base">
                Ksh. 45,000
              </span>
            </div>
          </div> */}

          {/*SEARCH BAR */}
          <div className="pb-2 px-2 pt-2 flex relative">
            <Search size={16} className="absolute bottom-1 top-5.5 left-5" />
            <Input
              id="input-button-group"
              placeholder="Search customers"
              className="h-11 rounded-full  bg-accent/90 focus-visible:ring-0 focus:ring-0 pl-8"
            />

            <Button className="absolute right-3 bottom-1 top-3.5 rounded-full">
              Search
            </Button>
          </div>

          <div className="flex items-center text-sm  cursor-pointer">
            <Select
              items={items}
              className=" border-0 outline-0 hover:text-primary"
            >
              <SelectTrigger
                className={cn(
                  "group data-popup-open:bg-accent rounded-sm w-fit not-data-popup-open:hover:[&_svg]:text-primary cursor-pointer font-medium  px-2 bg-transparent border-0 outline-0 focus-visible:border-0",
                )}
              >
                <span className="font-bold group-not-data-popup-open:group-hover:text-primary">
                  Sort by:
                </span>
                <SelectValue
                  placeholder="Recent activity"
                  className="group-not-data-popup-open:group-hover:text-primary"
                />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/*TABS */}
          <div className="flex gap-2 md:gap-4 justify-center items-center w-full pb-1">
            <Tab
              label="All"
              onClick={() => handleTabClick("All")}
              className={`px-4 ${customerFilter === "All" ? "bg-secondary" : ""}`}
            />
            <Tab
              label="Unpaid"
              onClick={() => handleTabClick("Unpaid")}
              className={`px-4 ${customerFilter === "Unpaid" ? "bg-secondary" : ""}`}
            />
            <Tab
              label="Settled"
              onClick={() => handleTabClick("Settled")}
              className={`px-4 ${customerFilter === "Settled" ? "bg-secondary" : ""}`}
            />
          </div>

          {/*CUSTOMER LIST */}
          <div className="pb-4 flex flex-col flex-1 min-h-0 overflow-y-auto px-2">
            {/*CUSTOMER COUNT */}
            <div className="pb-2 self-center">
              <span className="text-sm font-light">(40 customers found)</span>
            </div>
            {isGetAllDebtorsLoading
              ? Array.from({ length: 3 }, (_, index) => (
                  <CustomerCardSkeleton key={index} />
                ))
              : debtorList.map((profile) => (
                  <CustomerCard
                    key={profile._id}
                    customerName={profile.name}
                    amount={profile.debtorAmountDue}
                    className="pb-2"
                    onSelect={() => setSelectedCustomerId(profile._id)}
                    isSelected={selectedCustomerId === profile._id}
                  />
                ))}
          </div>

          {/*NEW CUSTOMER BUTTON*/}
          <div className="flex items-center justify-center">
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                setAddCustomerSelected(true);
              }}
            >
              <Plus />
              New Customer
            </Button>
          </div>
        </div>

        {/*RIGHT PANEL */}
        {selectedCustomerId && (
          <div
            className={cn(
              selectedCustomerId ? "block" : "hidden",
              "md:flex flex-col flex-1 pl-4 pr-2 min-h-0 min-w-75",
            )}
          >
            {/*SELECTED CUSTOMER INFO */}
            {isGetOneDebtorFetching ? (
              <DebtorInfoSkeleton />
            ) : (
              <div className="flex flex-col flex-1 min-h-0 mt-2">
                {
                  <div className="flex justify-between items-center pb-3 pl-2">
                    {/*CUSTOMER STATS/DETAILS*/}
                    <div className="flex justify-between items-center pb-2 pr-3">
                      {/*NAME */}
                      <span className="text-2xl font-semibold">
                        {debtorProfile.name}
                      </span>
                    </div>

                    <div className="flex gap-7 items-center justify-center">
                      {/*CUSTOMER DEBT */}
                      <div className="flex flex-col items-center text-sm">
                        <span>Total Unpaid</span>
                        <span className="text-lg text-destructive font-semibold">
                          {formatCurrency(debtorProfile.debtorAmountDue)}
                        </span>
                      </div>
                      {/*ADD DEBT BUTTON */}
                      <Button
                        size="lg"
                        type="button"
                        onClick={() => {
                          setDebtModalOpen(true);
                        }}
                      >
                        <Plus /> Add Debt
                      </Button>
                    </div>
                  </div>
                }

                {/*DEBT CARD */}
                <div className="flex flex-col flex-1 min-h-0 overflow-y-auto gap-4 pb-4 ">
                  {isGetDebtorTabsFetching
                    ? Array.from({ length: 5 }, (_, index) => (
                        <DebtorCardSkeleton key={index} />
                      ))
                    : debtorTabs?.tabs.map((tab) => {
                        return (
                          <DebtCard
                            tab={tab}
                            key={tab._id}
                            onClickEditItem={({ item, tab }) => {
                              setEditItemModalOpen(true);
                              setSelectedItem(item);
                              setSelectedTab(tab);
                            }}
                            onClickPayItem={() => {
                              setPayItemModalOpen(true);
                              //setPayItemIds(itemIs)
                            }}
                          ></DebtCard>
                        );
                      })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
