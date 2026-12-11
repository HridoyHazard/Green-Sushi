import mongoose from "mongoose";
import { connectDB } from "./db";
import { DEFAULT_CONTENT } from "./defaults";
import type { OrderStatus } from "./constants";
import { MenuItem, type MenuItemDocument } from "./models/menu-item";
import { Order, type OrderDocument } from "./models/order";
import { Testimonial, type TestimonialDocument } from "./models/testimonial";
import { Inquiry, type InquiryDocument } from "./models/inquiry";
import { SiteContent } from "./models/site-content";
import { User, type UserDocument } from "./models/user";
import type {
  AccountOrderSummary,
  CustomerProfile,
  CustomerSession,
  InquiryData,
  MenuItemData,
  OrderData,
  SiteContentData,
  TestimonialData,
} from "./types";
import { escapeRegex } from "./utils";
import { summarizeSustainability } from "./sustainability";

type WithId<T> = T & { _id: { toString(): string } };

function toPlain<T>(doc: unknown): WithId<T> {
  return doc as WithId<T>;
}

function mapMenuItem(doc: WithId<MenuItemDocument>): MenuItemData {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    jpName: doc.jpName ?? "",
    description: doc.description,
    price: doc.price,
    image: doc.image,
    category: doc.category,
    dietary: doc.dietary ?? [],
    allergens: doc.allergens ?? [],
    featured: Boolean(doc.featured),
    available: Boolean(doc.available),
    spiceLevel: doc.spiceLevel ?? 0,
    collectionPointId: doc.collectionPointId ?? "",
    dailySpecial: Boolean(doc.dailySpecial),
    sortOrder: doc.sortOrder ?? 0,
  };
}

function mapTestimonial(doc: WithId<TestimonialDocument>): TestimonialData {
  return {
    id: doc._id.toString(),
    name: doc.name,
    location: doc.location || "",
    dish: doc.dish ?? "",
    imageUrl: doc.imageUrl ?? "",
    rating: doc.rating,
    quote: doc.quote,
    approved: Boolean(doc.approved),
    featured: Boolean(doc.featured),
    pilot: Boolean(doc.pilot),
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

function mapOrder(doc: WithId<OrderDocument>): OrderData {
  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    publicToken: doc.publicToken,
    customer: {
      name: doc.customer.name,
      email: doc.customer.email,
      phone: doc.customer.phone,
    },
    fulfilment: doc.fulfilment,
    collectionPoint: doc.collectionPoint ?? "",
    address: doc.address ?? "",
    postcode: doc.postcode ?? "",
    requestedFor: doc.requestedFor || "As soon as possible",
    items: (doc.items ?? []).map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      allergens: item.allergens ?? [],
      customMaki: item.customMaki
        ? {
            base: item.customMaki.base,
            filling: item.customMaki.filling,
            sauce: item.customMaki.sauce,
            extras: item.customMaki.extras ?? [],
          }
        : undefined,
    })),
    subtotal: doc.subtotal,
    deliveryFee: doc.deliveryFee,
    discount: doc.discount,
    pointsRedeemed: doc.pointsRedeemed ?? 0,
    total: doc.total,
    status: doc.status,
    notes: doc.notes ?? "",
    packagingReturnedAt: doc.packagingReturnedAt
      ? new Date(doc.packagingReturnedAt).toISOString()
      : null,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function mapInquiry(doc: WithId<InquiryDocument>): InquiryData {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone ?? "",
    subject: doc.subject,
    message: doc.message,
    status: doc.status,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function getSiteContent(): Promise<SiteContentData> {
  try {
    await connectDB();
    const doc = await SiteContent.findOne({ key: "main" }).lean();
    if (!doc) return DEFAULT_CONTENT;
    return {
      announcement: doc.announcement || DEFAULT_CONTENT.announcement,
      heroEyebrow: doc.heroEyebrow || DEFAULT_CONTENT.heroEyebrow,
      heroTitle: doc.heroTitle || DEFAULT_CONTENT.heroTitle,
      heroSubtitle: doc.heroSubtitle || DEFAULT_CONTENT.heroSubtitle,
      email: doc.email || DEFAULT_CONTENT.email,
      phone: doc.phone || DEFAULT_CONTENT.phone,
      address: doc.address || DEFAULT_CONTENT.address,
      openingHours:
        doc.openingHours?.length > 0
          ? doc.openingHours
          : DEFAULT_CONTENT.openingHours,
      instagramUrl: doc.instagramUrl || DEFAULT_CONTENT.instagramUrl,
      facebookUrl: doc.facebookUrl || DEFAULT_CONTENT.facebookUrl,
      deliveryFee: doc.deliveryFee ?? DEFAULT_CONTENT.deliveryFee,
      freeDeliveryThreshold:
        doc.freeDeliveryThreshold ?? DEFAULT_CONTENT.freeDeliveryThreshold,
      minimumOrder: doc.minimumOrder ?? DEFAULT_CONTENT.minimumOrder,
      studentCode: doc.studentCode || DEFAULT_CONTENT.studentCode,
      studentDiscount: doc.studentDiscount ?? DEFAULT_CONTENT.studentDiscount,
      deliveryNote: doc.deliveryNote || DEFAULT_CONTENT.deliveryNote,
    };
  } catch (error) {
    // The public shell should still render if the database is briefly unavailable.
    console.error("Could not load site content:", error);
    return DEFAULT_CONTENT;
  }
}

export async function getMenuItems(options?: { includeUnavailable?: boolean }) {
  await connectDB();
  const filter = options?.includeUnavailable ? {} : { available: true };
  const docs = await MenuItem.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
  return docs.map((doc) =>
    mapMenuItem(toPlain<MenuItemDocument>(doc)),
  );
}

export async function getFeaturedMenuItems(limit = 3) {
  await connectDB();
  const docs = await MenuItem.find({ available: true, featured: true })
    .sort({ sortOrder: 1 })
    .limit(limit)
    .lean();
  return docs.map((doc) => mapMenuItem(toPlain<MenuItemDocument>(doc)));
}

export async function getMenuItemById(id: string) {
  await connectDB();
  const doc = await MenuItem.findById(id).lean();
  return doc ? mapMenuItem(toPlain<MenuItemDocument>(doc)) : null;
}

export async function getApprovedTestimonials(options?: {
  featuredOnly?: boolean;
  limit?: number;
}) {
  await connectDB();
  const filter: Record<string, unknown> = { approved: true };
  if (options?.featuredOnly) filter.featured = true;
  let query = Testimonial.find(filter).sort({ featured: -1, createdAt: -1 });
  if (options?.limit) query = query.limit(options.limit);
  const docs = await query.lean();
  return docs.map((doc) => mapTestimonial(toPlain<TestimonialDocument>(doc)));
}

export async function getAllTestimonials() {
  await connectDB();
  const docs = await Testimonial.find().sort({ approved: 1, createdAt: -1 }).lean();
  return docs.map((doc) => mapTestimonial(toPlain<TestimonialDocument>(doc)));
}

export async function getCustomerProfile(
  id: string,
): Promise<CustomerProfile | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const doc = await User.findOne({ _id: id, role: "customer" }).lean();
  if (!doc) return null;
  const user = toPlain<UserDocument>(doc);
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    address: user.address ?? "",
    postcode: user.postcode ?? "",
    taste: {
      spice: user.taste?.spice ?? "",
      veganOnly: Boolean(user.taste?.veganOnly),
      glutenFreeOnly: Boolean(user.taste?.glutenFreeOnly),
      noRawFish: Boolean(user.taste?.noRawFish),
    },
    standingOrder: {
      active: Boolean(user.standingOrder?.active),
      weekday: user.standingOrder?.weekday ?? 4,
      time: user.standingOrder?.time ?? "12:30",
      collectionPointId: user.standingOrder?.collectionPointId ?? "",
      items: (user.standingOrder?.items ?? []).map((item) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        customMaki: item.customMaki
          ? {
              base: item.customMaki.base,
              filling: item.customMaki.filling,
              sauce: item.customMaki.sauce,
              extras: item.customMaki.extras ?? [],
            }
          : undefined,
      })),
    },
    greenPoints: user.greenPoints ?? 0,
  };
}

export async function getCustomerOrders(
  session: Pick<CustomerSession, "sub">,
  limit = 20,
): Promise<AccountOrderSummary[]> {
  await connectDB();
  const docs = await Order.find({ customerId: session.sub })
    .sort({ createdAt: -1 })
    .limit(Math.min(50, Math.max(1, limit)))
    .lean();

  return docs.map((doc) => {
    const order = toPlain<OrderDocument>(doc);
    return {
      id: order._id.toString(),
      orderNumber: order.orderNumber,
      publicToken: order.publicToken,
      status: order.status,
      fulfilment: order.fulfilment,
      collectionPoint: order.collectionPoint ?? "",
      total: order.total,
      createdAt: new Date(order.createdAt).toISOString(),
      items: (order.items ?? []).map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        customMaki: item.customMaki
          ? {
              base: item.customMaki.base,
              filling: item.customMaki.filling,
              sauce: item.customMaki.sauce,
              extras: item.customMaki.extras ?? [],
            }
          : undefined,
      })),
    };
  });
}

export async function getOrderByToken(token: string) {
  await connectDB();
  const doc = await Order.findOne({ publicToken: token }).lean();
  return doc ? mapOrder(toPlain<OrderDocument>(doc)) : null;
}

export async function getOrderById(id: string) {
  await connectDB();
  const doc = await Order.findById(id).lean();
  return doc ? mapOrder(toPlain<OrderDocument>(doc)) : null;
}

export async function getOrders(options: {
  query?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  await connectDB();
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(5, options.limit ?? 10));
  const filter: Record<string, unknown> = {};

  if (options.status && options.status !== "all") {
    filter.status = options.status;
  }

  if (options.query) {
    const regex = new RegExp(escapeRegex(options.query), "i");
    filter.$or = [
      { orderNumber: regex },
      { "customer.name": regex },
      { "customer.email": regex },
      { "customer.phone": regex },
    ];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((doc) => mapOrder(toPlain<OrderDocument>(doc))),
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getInquiries(options: {
  query?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  await connectDB();
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(5, options.limit ?? 10));
  const filter: Record<string, unknown> = {};

  if (options.status && options.status !== "all") {
    filter.status = options.status;
  }
  if (options.query) {
    const regex = new RegExp(escapeRegex(options.query), "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { subject: regex },
      { message: regex },
    ];
  }

  const [docs, total] = await Promise.all([
    Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Inquiry.countDocuments(filter),
  ]);

  return {
    inquiries: docs.map((doc) => mapInquiry(toPlain<InquiryDocument>(doc))),
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getStandingOrders() {
  await connectDB();
  const docs = await User.find({
    role: "customer",
    "standingOrder.active": true,
  })
    .select("name email standingOrder")
    .sort({ "standingOrder.weekday": 1, "standingOrder.time": 1 })
    .limit(50)
    .lean();
  return docs.map((doc) => {
    const user = toPlain<UserDocument>(doc);
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      weekday: user.standingOrder?.weekday ?? 4,
      time: user.standingOrder?.time ?? "12:30",
      collectionPointId: user.standingOrder?.collectionPointId ?? "",
      itemCount: (user.standingOrder?.items ?? []).reduce(
        (sum, item) => sum + item.quantity,
        0,
      ),
    };
  });
}

export async function getDashboardData() {
  await connectDB();
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    ordersToday,
    pendingOrders,
    newInquiries,
    weekAggregate,
    recentOrders,
    popular,
    pendingReviews,
  ] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    Order.countDocuments({ status: { $in: ["pending", "confirmed", "preparing"] } }),
    Inquiry.countDocuments({ status: "new" }),
    Order.aggregate<{ _id: null; revenue: number; count: number }>([
      {
        $match: {
          createdAt: { $gte: weekAgo },
          status: { $ne: "cancelled" },
        },
      },
      { $group: { _id: null, revenue: { $sum: "$total" }, count: { $sum: 1 } } },
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Order.aggregate<{ _id: string; name: string; quantity: number }>([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.menuItemId",
          name: { $first: "$items.name" },
          quantity: { $sum: "$items.quantity" },
        },
      },
      { $sort: { quantity: -1 } },
      { $limit: 5 },
    ]),
    Testimonial.countDocuments({ approved: false }),
  ]);

  return {
    ordersToday,
    pendingOrders,
    newInquiries,
    weekRevenue: weekAggregate[0]?.revenue ?? 0,
    weekOrders: weekAggregate[0]?.count ?? 0,
    recentOrders: recentOrders.map((doc) =>
      mapOrder(toPlain<OrderDocument>(doc)),
    ),
    popularItems: popular,
    pendingReviews,
  };
}

export async function getOrderStatusCounts() {
  await connectDB();
  const rows = await Order.aggregate<{ _id: OrderStatus; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  return rows.reduce<Record<string, number>>((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});
}

// shortcut: loads only the fields the counters need; switch to an aggregation
// if order volume ever makes this heavy.
export async function getSustainabilityStats() {
  try {
    await connectDB();
    const docs = await Order.find(
      {},
      { status: 1, fulfilment: 1, packagingReturnedAt: 1 },
    ).lean();
    return summarizeSustainability(docs);
  } catch (error) {
    // Keep the public page rendering; counters simply read as zero this time.
    console.error("Could not load sustainability stats:", error);
    return summarizeSustainability([]);
  }
}
