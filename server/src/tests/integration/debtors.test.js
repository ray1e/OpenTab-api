import request from "supertest";
import app from "../../app.js";
import { reqAddDebtor, resAddDebtor } from "../../utils/debtor.test.data.js";
import { updateDebtorTotals } from "../../services/debtor.services.js";
import mongoose from "mongoose";

// an id that does not match mongodb object ids
let invalidId = "6tedc8ec7e5d472f9b31c67p";
let nonExistentId = new mongoose.Types.ObjectId();

describe("debtor routes", () => {
  describe("create debtor", () => {
    it("returns 201 and created debt profile", async () => {
      const res = await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject(resAddDebtor);
    });
  });

  describe("get all debt profiles", () => {
    beforeEach(
      async () =>
        await request(app)
          .post("/api/v1/debtors")
          .set("Connection", "close")
          .send(reqAddDebtor)
          .set("Content-Type", "application/json")
    );

    it("returns 200 and debtors when no query is provided", async () => {
      const res = await request(app).get("/api/v1/debtors");
      console.log("res.body", res.body);
      const debtor = res.body.data.debtorProfiles[0];

      expect(res.status).toBe(200);
      expect(debtor).toEqual(
        expect.objectContaining({
          _id: expect.any(String),
          name: expect.any(String),
        })
      );
    });

    it("returns 200 and all debt profiles when include=tabs query is provided", async () => {
      const res = await request(app).get("/api/v1/debtors?include=tabs");
      const debtor = res.body.data.debtorProfiles[0];
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual(
        expect.objectContaining({
          debtorCount: expect.any(Number),
          debtorProfiles: expect.any(Array),
          pagination: expect.any(Object),
        })
      );
      expect(debtor).toEqual(
        expect.objectContaining({
          _id: expect.any(String),
          name: "simon",
          debtorTotalAmount: 30,
          debtorPaidAmount: 0,
          debtorAmountDue: 30,
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
          tabs: expect.arrayContaining([
            expect.objectContaining({
              _id: expect.any(String),
              debtorId: expect.any(String),
              dateTaken: "2026-10-08T09:00:00.000Z",
              tabPaid: false,
              tabTotalAmount: 30,
              tabPaidAmount: 0,
              tabAmountDue: 30,
              items: [
                {
                  _id: expect.any(String),
                  itemName: "Coffee",
                  itemPrice: 10,
                  itemQuantity: 2,
                  itemPaid: false,
                },
                {
                  _id: expect.any(String),
                  itemName: "Sandwich",
                  itemPrice: 10,
                  itemQuantity: 1,
                  itemPaid: false,
                },
              ],
              createdAt: expect.any(String),
              updatedAt: expect.any(String),
            }),
          ]),
        })
      );
    });

    it("returns 400 when unknown query parameters are passed", async () => {
      const res = await request(app).get("/api/v1/debtors?includesss=tabs");

      expect(res.status).toBe(400);
    });

    it("returns 400 when unknown include values are passed", async () => {
      const res = await request(app).get("/api/v1/debtors?include=tabsss");

      expect(res.status).toBe(400);
    });

    it("returns debts in descending order based on a debtor's most recently added tab", async () => {
      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send({
          name: "Mark",
          dateTaken: "2026-10-16T09:00:00.000Z",
          items: [
            {
              itemName: "matchbox",
              itemPrice: 3.5,
              itemQuantity: 2,
              itemActive: true,
            },
            {
              itemName: "pencil",
              itemPrice: 8,
              itemQuantity: 1,
            },
          ],
        })
        .set("Content-Type", "application/json");

      await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send({
          name: "Luke",
          dateTaken: "2026-08-16T09:00:00.000Z",
          items: [
            {
              itemName: "watch",
              itemPrice: 3.5,
              itemQuantity: 2,
              itemActive: true,
            },
            {
              itemName: "cpu",
              itemPrice: 8,
              itemQuantity: 1,
            },
          ],
        })
        .set("Content-Type", "application/json");
      const res = await request(app).get("/api/v1/debtors?include=tabs");
      const debtProfiles = res.body.data.debtorProfiles;
      const dateTakenArray = debtProfiles.map((profile) => {
        // map inside a tab and return an array of dateTaken dates and returns max date
        const maxTabDatesArray = profile.tabs.map((tab) => {
          return Date.parse(tab.dateTaken);
        });
        return Math.max(...maxTabDatesArray);
      });
      const isDateSorted = dateTakenArray.every(
        (date, index) => index === 0 || dateTakenArray[index - 1] >= date
      );

      expect(isDateSorted).toBeTruthy();
    });
  });

  describe("get one debt profile", () => {
    beforeEach(
      async () =>
        await request(app)
          .post("/api/v1/debtors")
          .set("Connection", "close")
          .send(reqAddDebtor)
          .set("Content-Type", "application/json")
    );
    it("returns 200 and a debt profile", async () => {
      const getRes = await request(app).get("/api/v1/debtors?include=tabs");

      const debtorId = getRes.body.data.debtorProfiles[0]._id;
      const res = await request(app).get(
        `/api/v1/debtors/${debtorId}/debt-profile`
      );
      const debtorProfile = res.body.data;

      expect(res.status).toBe(200);
      expect(debtorProfile).toHaveProperty("debtor");
      expect(debtorProfile).toHaveProperty("tabs");
    });

    it("returns 400 when invalid debtorId is used", async () => {
      const debtorId = "67kdcdb67787bbe05df7c643";
      const res = await request(app).get(
        `/api/v1/debtors/${debtorId}/debt-profile`
      );
      expect(res.status).toBe(400);
    });
  });

  describe("get a debtors tabs", () => {
    let debtorId;
    beforeEach(async () => {
      const createDebtorResponse = await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      debtorId = createDebtorResponse.body.data.debtor._id;

      for (let addedTabs = 0; addedTabs < 10; addedTabs++) {
        await request(app)
          .post("/api/v1/tabs")
          .send({
            debtorId: debtorId,
            dateTaken: "2026-11-08T09:00:00.000Z",
            items: [
              {
                itemName: "man city",
                itemPrice: 350000,
                itemQuantity: 2,
              },
              {
                itemName: "land",
                itemPrice: 5000,
                itemQuantity: 2,
              },
            ],
          });
      }
    });

    it("returns 200 and paginated results", async () => {
      const getDebtorsResponse = await request(app).get(
        `/api/v1/debtors/${debtorId}/tabs`
      );
      const tabs = getDebtorsResponse.body.data.tabs;

      expect(getDebtorsResponse.status).toBe(200);
      expect(tabs.length).toBe(10);
      expect(getDebtorsResponse.body.data.hasNextPage).toBe(true);
    });

    it("returns 400 if invalid debtor id is provided", async () => {
      const getDebtorsResponse = await request(app).get(
        `/api/v1/debtors/${invalidId}/tabs`
      );

      expect(getDebtorsResponse.status).toBe(400);
    });

    it("returns 404 when a valid debtor id does not exist", async () => {
      const getDebtorsResponse = await request(app).get(
        `/api/v1/debtors/${nonExistentId}/tabs`
      );

      expect(getDebtorsResponse.status).toBe(404);
    });
  });
});

describe("debtor services", () => {
  describe("update debtor totals", () => {
    let debtorId;

    beforeEach(async () => {
      const createDebtorResponse = await request(app)
        .post("/api/v1/debtors")
        .set("Connection", "close")
        .send(reqAddDebtor)
        .set("Content-Type", "application/json");

      debtorId = createDebtorResponse.body.data.debtor._id;
    });
    //added debtor has totalAmount=30, paidAmount=0, amountDue=30

    it("calculates and updates the totals when change is positive", async () => {
      const totalAmountDelta = 10;
      const paidAmountDelta = 0;
      const amountDueDelta = 5;

      await updateDebtorTotals({
        debtorId,
        totalAmountDelta,
        paidAmountDelta,
        amountDueDelta,
      });

      const getDebtorProfileResponse = await request(app).get(
        `/api/v1/debtors/${debtorId}/debt-profile`
      );

      const debtorProfile = getDebtorProfileResponse.body.data.debtor;

      expect(debtorProfile.debtorTotalAmount).toBe(40);
      expect(debtorProfile.debtorPaidAmount).toBe(0);
      expect(debtorProfile.debtorAmountDue).toBe(35);
    });

    it("calculates and updates the totals when change is negative", async () => {
      const totalAmountDelta = -10;
      const paidAmountDelta = 0;
      const amountDueDelta = -5;

      await updateDebtorTotals({
        debtorId,
        totalAmountDelta,
        paidAmountDelta,
        amountDueDelta,
      });

      const getDebtorProfileResponse = await request(app).get(
        `/api/v1/debtors/${debtorId}/debt-profile`
      );
      const debtorProfile = getDebtorProfileResponse.body.data.debtor;

      expect(debtorProfile.debtorTotalAmount).toBe(20);
      expect(debtorProfile.debtorPaidAmount).toBe(0);
      expect(debtorProfile.debtorAmountDue).toBe(25);
    });
  });
});
