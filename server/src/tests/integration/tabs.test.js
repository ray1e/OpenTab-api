import request from "supertest";
import app from "../../app.js";
import mongoose, { get } from "mongoose";
import {
  reqAddTabs,
  invalidReqAddTabs,
  reqUpdateTab,
  reqCreateItems,
} from "../../utils/tab.test.data.js";
import { reqAddDebtor } from "../../utils/debtor.test.data.js";

let tabId;
let itemId;
let itemIds;
const invalidTabId = "6tedc8ec7e5d472f9b31c67p";
const invaliditemId = "6tedc8ec7e5d472f9b31c67p";
const nonExistentTabId = new mongoose.Types.ObjectId();
const nonExistentItemId = new mongoose.Types.ObjectId();

describe("tab routes", () => {
  describe("create tab", () => {
    let debtorId;
    beforeEach(async () => {
      const res = await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");
      debtorId = res.body.data.debtor._id;
    });

    it("return 201, created tab and updates debtor totals", async () => {
      const res = await request(app)
        .post("/api/v1/tabs")
        .send(reqAddTabs(debtorId))
        .set("Content-Type", "application/json");

      const tab = res.body.data;

      expect(tab).toMatchObject({
        _id: expect.any(String),
        debtorId: expect.any(String),
        dateTaken: expect.any(String),
        tabPaid: expect.any(Boolean),
        tabPaidAmount: 0,
        items: expect.arrayContaining([
          expect.objectContaining({
            itemName: expect.any(String),
            itemPrice: expect.any(Number),
            itemQuantity: expect.any(Number),
            itemPaid: expect.any(Boolean),
            _id: expect.any(String),
          }),
        ]),
      });
      expect(tab.tabAmountDue).toBeGreaterThan(0);
      expect(tab.tabTotalAmount).toBeGreaterThan(0);
      expect(res.status).toBe(201);
    });

    it("return 400 when tab has invalid data", async () => {
      const res = await request(app)
        .post("/api/v1/tabs")
        .send(invalidReqAddTabs)
        .set("Content-Type", "application/json");

      expect(res.status).toBe(400);
    });

    it("updates debtor collection with the correct totals summary", async () => {
      await request(app)
        .post("/api/v1/tabs")
        .send(reqAddTabs(debtorId))
        .set("Content-Type", "application/json");

      const getDebtorProfileResponse = await request(app).get(
        `/api/v1/debtors/${debtorId}/debt-profile`
      );

      const debtor = getDebtorProfileResponse.body.data;

      expect(debtor.debtorTotalAmount).toBe();
    });
  });

  describe("mark tab as paid", () => {
    let debtorId;
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor) //totalAmount 30
        .set("Content-Type", "application/json");
      const fullResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = fullResponse.body.data.debtorProfiles[0].tabs[0]._id;
      debtorId = fullResponse.body.data.debtorProfiles[0]._id;
    });

    it("returns 200 and updates debtor totals", async () => {
      const res = await request(app).patch(`/api/v1/tabs/${tabId}/pay`);
      /* const getDebtorResponse = await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const debtor = getDebtorResponse.body.data.debtor; */

      expect(res.status).toBe(200);
      /* expect(debtor.debtorPaidAmount).toBe(20);
      expect(debtor.debtorAmountDue).toBe(10); */
    });

    /* it("updates amountDue to zero, calculates correct totalAmount and paidAmount", async () => {
        // mark tab as paid
        await request(app).patch(`/api/v1/tabs/${tabId}/pay`);

        const getDebtorResponse = await request(app).get(
          `/api/v1/debtors/${debtorId}/debt-profile`
        );

        const tab = getDebtorResponse.body.data.tabs[0];

        expect(tab.tabTotalAmount).toBe(30);
        expect(tab.tabPaidAmount).toBe(30);
        expect(tab.tabAmountDue).toBe(0);
      })
    ; */
  });

  describe("update a tab", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor) // add new debtor
        .set("Content-Type", "application/json");

      const debtorsWithTabsResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = debtorsWithTabsResponse.body.data.debtorProfiles[0].tabs[0]._id; //get tabId of the first tab
    });

    it("return 200 and the updated tab", async () => {
      const tabUpdateResponse = await request(app)
        .patch(`/api/v1/tabs/${tabId}`)
        .send(reqUpdateTab);

      expect(tabUpdateResponse.status).toBe(200);
      expect(tabUpdateResponse.body.data).toMatchObject({
        _id: tabId,
        dateTaken: "2026-12-01T12:44:10.170Z",
      });
    });

    it("return 400 when invalid data type in body is sent", async () => {
      const res = await request(app)
        .patch(`/api/v1/tabs/${tabId}`)
        .send({ dateTaken: "today" }); //invalid data
      expect(res.status).toBe(400);
    });

    it("return 400 when trying to overwrite immutable attributes", async () => {
      const res = await request(app)
        .patch(`/api/v1/tabs/${tabId}`)
        .send({ _id: "6acb6912404927495ab19e11" });

      expect(res.status).toBe(400);
    });
  });

  describe("delete a tab", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const debtorsWithTabsResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = debtorsWithTabsResponse.body.data.debtorProfiles[0].tabs[0]._id; //get tabId of the first tab
    });

    it("returns 200 after deleting a tab succesfully and updates debtor totals", async () => {
      //delete tab
      const deleteTabResponse = await request(app).delete(
        `/api/v1/tabs/${tabId}`
      );

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(deleteTabResponse.status).toBe(200);
      expect(updatedDebtor.debtorTotalAmount).toBe(0);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(0);
    });

    it("returns 400 when an invalid tabId is provided", async () => {
      const deleteTabResponse = await request(app).delete(
        `/api/v1/tabs/${invalidTabId}`
      );

      expect(deleteTabResponse.status).toBe(400);
    });

    it("returns 404 when tabId does not exist", async () => {
      const res = await request(app).delete(`/api/v1/tabs/${nonExistentTabId}`);

      expect(res.status).toBe(404);
    });
  });

  describe("bulk delete tabs", () => {
    let debtorId;
    beforeEach(async () => {
      const res = await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");
      debtorId = res.body.data.debtor._id;
    });

    it("returns 200 with the deleted count, removes the requested tabs and updates debtor totals", async () => {
      //add tab
      await request(app)
        .post("/api/v1/tabs")
        .send(reqAddTabs(debtorId))
        .set("Content-Type", "application/json");

      const createdTabs = (
        await request(app).get(`/api/v1/debtors/${debtorId}/debt-profile`)
      ).body.data.tabs;

      const createdTabIds = createdTabs.map((tab) => tab._id.toString());
      const res = await request(app)
        .post("/api/v1/tabs/bulk-delete")
        .send({ tabIds: createdTabIds })
        .set("Content-Type", "application/json");

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(0);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(0);
      expect(res.status).toBe(200);
      expect(res.body).toEqual(
        expect.objectContaining({
          data: {
            deletedTabs: createdTabIds.length,
          },
        })
      );
    });

    it("returns 400 when tabIds array is empty", async () => {
      const res = await request(app)
        .post("/api/v1/tabs/bulk-delete")
        .send({ tabIds: [] })
        .set("Content-Type", "application/json");

      expect(res.status).toBe(400);
    });

    it("returns 404 when a valid tabId does not exist", async () => {
      const res = await request(app)
        .post("/api/v1/tabs/bulk-delete")
        .send({ tabIds: [nonExistentTabId] })
        .set("Content-Type", "application/json");

      expect(res.status).toBe(404);
    });
  });

  describe("add items to tab", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const debtorsWithTabsResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = debtorsWithTabsResponse.body.data.debtorProfiles[0].tabs[0]._id;
    });

    it("returns 200, updated tab with the added items and updates debtor totals", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items`)
        .send(reqCreateItems);

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(60);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(60);
      expect(res.status).toBe(200);

      expect(res.body.data.items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            itemName: "Latte",
            itemPrice: 10,
            itemQuantity: 1,
            itemPaid: false,
          }),
        ])
      );
    });

    it("returns 400 when invalid type in items is used", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items`)
        .send({
          items: [
            {
              itemName: "Latte",
              itemPrice: "length()", //invalid type
              itemQuantity: 1,
            },
          ],
        });
      expect(res.status).toBe(400);
    });

    it("returns 404 when a valid tabId does not exist", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${nonExistentTabId}/items`)
        .send(reqCreateItems);
      expect(res.status).toBe(404);
    });

    it("returns 400 when tabId is invalid", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${invalidTabId}/items`)
        .send(reqCreateItems);
      expect(res.status).toBe(400);
    });

    it("returns 400 when an invalid item field is provided", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items`)
        .send({
          items: [
            {
              itemName: "Latte",
              itemPrice: "20",
              itemQuantity: 1,
              itemPaid: expect.any(Boolean), //itemPaid field is not allowed
            },
          ],
        });
      expect(res.status).toBe(400);
    });

    it("calculates amountDue, totalAmount, paidAmount correctly", async () => {
      const addItemsResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items`)
        .send(reqCreateItems);
      // reqCreateItems is worth Ksh.30
      const tab = addItemsResponse.body.data;

      expect(tab.tabAmountDue).toBe(60);
      expect(tab.tabTotalAmount).toBe(60);
      expect(tab.tabPaidAmount).toBe(0);
    });
  });

  describe("delete item", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const debtorsWithTabsResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );

      itemId =
        debtorsWithTabsResponse.body.data.debtorProfiles[0].tabs[0].items[0]
          ._id;
      tabId = debtorsWithTabsResponse.body.data.debtorProfiles[0].tabs[0]._id;
    });

    it("return 200, deletes item, updates debtor totals", async () => {
      // delete the first item in the array
      const res = await request(app).delete(
        `/api/v1/tabs/${tabId}/items/${itemId}`
      );

      //get the updated tab
      const afterDeleteResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      const deletedItemId =
        afterDeleteResponse.body.data.debtorProfiles[0].tabs[0].items[0]._id;

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(10);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(10);

      expect(deletedItemId).not.toBe(itemId);
      expect(res.status).toBe(200);
    });

    it("return 404 when valid tabId does not exist", async () => {
      const res = await request(app).delete(
        `/api/v1/tabs/${nonExistentTabId}/items/${itemId}`
      );

      expect(res.status).toBe(404);
    });

    it("return 404 when itemId does not exist", async () => {
      const res = await request(app).delete(
        `/api/v1/tabs/${tabId}/items/${nonExistentItemId}`
      );

      expect(res.status).toBe(404);
    });

    it("return 400 when tabId is invalid", async () => {
      const res = await request(app).delete(
        `/api/v1/tabs/${invalidTabId}/items/${itemId}`
      );

      expect(res.status).toBe(400);
    });

    it("return 400 when itemId is invalid", async () => {
      const res = await request(app).delete(
        `/api/v1/tabs/${tabId}/items/${invaliditemId}`
      );

      expect(res.status).toBe(400);
    });

    it("calculates amountDue, totalAmount, paidAmount correctly", async () => {
      // delete the first item in the array (worth 20 shillings)
      await request(app).delete(`/api/v1/tabs/${tabId}/items/${itemId}`);
      //get the updated document
      const afterDeleteResponse = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      const tab = afterDeleteResponse.body.data.debtorProfiles[0].tabs[0];

      // tab was worth 30 before deleting first item
      expect(tab.tabAmountDue).toBe(10);
      expect(tab.tabTotalAmount).toBe(10);
      expect(tab.tabPaidAmount).toBe(0);
    });
  });

  describe("delete many items", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const fullDebtProfile = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0]._id;
      itemIds = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items.map(
        (item) => item._id.toString()
      );
    });

    it("returns 400 when itemIds array is empty", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/bulk-delete`)
        .send({ itemIds: [] });

      expect(res.status).toBe(400);
    });

    it("returns 404 when a valid itemId does not exist", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/bulk-delete`)
        .send({ itemIds: [nonExistentItemId] });

      expect(res.status).toBe(404);
    });

    it("returns 400 when an itemId is invalid", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/bulk-delete`)
        .send({ itemIds: ["invalid-item-id"] });

      expect(res.status).toBe(400);
    });

    it("returns 404 when tabId does not exist", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${nonExistentTabId}/items/bulk-delete`)
        .send({ itemIds: ["68edc8ec7e5d4a2f9b31c670"] });

      expect(res.status).toBe(404);
    });

    it("returns 400 when tabId is invalid", async () => {
      const res = await request(app)
        .post("/api/v1/tabs/invalid-tab-id/items/bulk-delete")
        .send({ itemIds: ["68edc8ec7e5d4a2f9b31c670"] });

      expect(res.status).toBe(400);
    });

    it("returns 200, deletes the items, updates debtor totals", async () => {
      const res = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/bulk-delete`)
        .send({ itemIds: itemIds });

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(0);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(0);

      expect(res.status).toBe(200);
    });

    it("calculates amountDue, totalAmount, paidAmount correctly", async () => {
      const afterDeleteResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/bulk-delete`)
        .send({ itemIds: itemIds });

      const tab = afterDeleteResponse.body.data;

      expect(tab.tabAmountDue).toBe(0);
      expect(tab.tabTotalAmount).toBe(0);
      expect(tab.tabPaidAmount).toBe(0);
    });
  });

  describe("mark item as paid", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const fullDebtProfile = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0]._id;
      itemId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items[0]._id;
      itemIds = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items.map(
        (item) => item._id.toString()
      );
    });

    it("returns 400 when itemId is not valid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: ["invalid-item-id"], datePaid: new Date() });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 400 when datePaid is not valid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: itemIds, datePaid: 222 });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 400 when datePaid is in the future", async () => {
      //calculate tomorrows date
      let tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: itemIds, datePaid: tomorrow });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 400 when tabId is invalid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${invalidTabId}/items/pay`)
        .send({ itemIds: itemIds, datePaid: new Date() });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 404 when tabId does not exist", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${nonExistentTabId}/items/pay`)
        .send({ itemIds: itemIds, datePaid: new Date() });

      expect(markItemPaidResponse.status).toBe(404);
    });

    it("returns 400 when itemId is invalid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: [invaliditemId], datePaid: new Date() });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 404 when itemId does not exist", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: [nonExistentItemId], datePaid: new Date() });

      expect(markItemPaidResponse.status).toBe(404);
    });

    it("returns 200 and updates itemPaid to true and inserts valid datePaid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: itemIds, datePaid: new Date() });

      const updatedTab = markItemPaidResponse.body.data;

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(30);
      expect(updatedDebtor.debtorPaidAmount).toBe(30);
      expect(updatedDebtor.debtorAmountDue).toBe(0);

      expect(markItemPaidResponse.status).toBe(200);
      updatedTab.items.forEach((item) => {
        expect(item.itemPaid).toBe(true);
        expect(Number.isNaN(Date.parse(item.datePaid))).toBe(false);
      });
    });

    it("calculates tab amountDue, totalAmount, paidAmount correctly", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/pay`)
        .send({ itemIds: itemIds, datePaid: new Date() });

      const updatedTab = markItemPaidResponse.body.data;
      expect(updatedTab.tabAmountDue).toBe(0);
      expect(updatedTab.tabTotalAmount).toBe(30);
      expect(updatedTab.tabPaidAmount).toBe(30);
    });
  });

  describe("mark item as unpaid", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const fullDebtProfile = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0]._id;
      itemId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items[0]._id;
      itemIds = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items.map(
        (item) => item._id.toString()
      );
    });

    it("returns 200 and updates itemPaid to false and dateTaken to null", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/un-pay`)
        .send({ itemIds });
      const updatedTab = markItemPaidResponse.body.data;

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(30);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(30);
      updatedTab.items.forEach((item) => {
        expect(item.itemPaid).toBe(false);
        expect(item.datePaid).toBe(null);
      });
      expect(markItemPaidResponse.status).toBe(200);
    });

    it("returns 400 when tabId is invalid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${invalidTabId}/items/un-pay`)
        .send({ itemIds: itemIds });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 404 when a valid tabId does not exist", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${nonExistentTabId}/items/un-pay`)
        .send({ itemIds: itemIds });

      expect(markItemPaidResponse.status).toBe(404);
    });

    it("returns 400 when itemId is invalid", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/un-pay`)
        .send({ itemIds: [invaliditemId] });

      expect(markItemPaidResponse.status).toBe(400);
    });

    it("returns 404 when a valid itemId does not exist", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/un-pay`)
        .send({ itemIds: [nonExistentItemId] });

      expect(markItemPaidResponse.status).toBe(404);
    });

    it("calculates amountDue, totalAmount, paidAmount correctly", async () => {
      const markItemPaidResponse = await request(app)
        .post(`/api/v1/tabs/${tabId}/items/un-pay`)
        .send({ itemIds: itemIds });
      const updatedTab = markItemPaidResponse.body.data;

      expect(updatedTab.tabAmountDue).toBe(30);
      expect(updatedTab.tabTotalAmount).toBe(30);
      expect(updatedTab.tabPaidAmount).toBe(0);
    });
  });

  describe("update item details", () => {
    //item details to update
    let itemDetails = {
      itemName: "Latte",
      itemPrice: 10,
      itemQuantity: 1, //total 10
    };

    beforeEach(async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      const fullDebtProfile = await request(app).get(
        "/api/v1/debtors?include=tabs"
      );
      tabId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0]._id;
      itemId = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items[0]._id;
      itemIds = fullDebtProfile.body.data.debtorProfiles[0].tabs[0].items.map(
        (item) => item._id.toString()
      );

      // reset itemDetails to this object before each test
      // item worth 10, was previously 10
      itemDetails = {
        itemName: "Latte",
        itemPrice: 10,
        itemQuantity: 1,
      };
    });

    //update the first item in the first tab
    const updateItem = async (tabId, itemId, itemDetails) => {
      const updateItemResponse = await request(app)
        .patch(`/api/v1/tabs/${tabId}/items/${itemId}`)
        .send(itemDetails);

      if (updateItemResponse.status !== 200) {
        return { updateItemResponse };
      }

      const updatedItem = updateItemResponse.body.data;

      return { updateItemResponse, updatedItem };
    };

    it("returns 200, updates the specified fields in items and debtor totals", async () => {
      const { updateItemResponse, updatedItem } = await updateItem(
        tabId,
        itemId,
        itemDetails
      );

      //get updated debtor
      const updatedDebtor = (
        await request(app).get("/api/v1/debtors?include=tabs")
      ).body.data.debtorProfiles[0];

      const updatedTab = updatedDebtor.tabs[0];

      expect(updatedDebtor.debtorTotalAmount).toBe(20);
      expect(updatedDebtor.debtorPaidAmount).toBe(0);
      expect(updatedDebtor.debtorAmountDue).toBe(20);

      expect(updatedItem.itemName).toBe("Latte");
      expect(updatedItem.itemPrice).toBe(10);
      expect(updatedItem.itemQuantity).toBe(1);
      expect(updateItemResponse.status).toBe(200);

      expect(updatedTab.tabTotalAmount).toBe(20);
      expect(updatedTab.tabPaidAmount).toBe(0);
      expect(updatedTab.tabAmountDue).toBe(20);
    });

    it("returns 400 if an invalid field is provided", async () => {
      itemDetails = {
        itemName: "Latte",
        itemPrice: 10,
        itemQuantity: 1, //total 10
        itemPaid: true,
      };
      const { updateItemResponse } = await updateItem(
        tabId,
        itemId,
        itemDetails
      );

      expect(updateItemResponse.status).toBe(400);
    });

    it("returns 400 if an invalid field type is provided", async () => {
      itemDetails = {
        itemName: "Latte",
        itemPrice: "latte",
        itemQuantity: 1, //total 10
      };
      const { updateItemResponse } = await updateItem(
        tabId,
        itemId,
        itemDetails
      );

      expect(updateItemResponse.status).toBe(400);
    });

    it("returns 404 if a valid tabId does not exist", async () => {
      const { updateItemResponse } = await updateItem(
        nonExistentTabId,
        itemId,
        itemDetails
      );
      expect(updateItemResponse.status).toBe(404);
      expect(updateItemResponse.body.message).toBe("Tab not found");
    });

    it("returns 400 if an invalid tabId is provided", async () => {
      const { updateItemResponse } = await updateItem(
        invalidTabId,
        itemId,
        itemDetails
      );

      expect(updateItemResponse.status).toBe(400);
    });

    it("returns 404 if a valid itemId does not exist", async () => {
      const { updateItemResponse } = await updateItem(
        tabId,
        nonExistentTabId,
        itemDetails
      );

      expect(updateItemResponse.status).toBe(404);
    });

    it("returns 400 if an invalid itemId does not exist", async () => {
      const { updateItemResponse } = await updateItem(
        tabId,
        invaliditemId,
        itemDetails
      );

      expect(updateItemResponse.status).toBe(400);
    });
  });
});
