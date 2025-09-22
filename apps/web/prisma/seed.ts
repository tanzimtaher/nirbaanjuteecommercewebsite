// prisma/seed.ts - SQLite version
import { PrismaClient } from "@prisma/client";
import fs from "node:fs/promises";
import path from "node:path";
import Papa from "papaparse";

const prisma = new PrismaClient();

async function parseCsv(file: string) {
  const raw = await fs.readFile(file, "utf8");
  return Papa.parse(raw, { header: true }).data;
}

async function main() {
  // 0) ensure categories
  const cats = [
    { slug: "jute-shopping-bag", name: "Jute Shopping Bag" },
    { slug: "jute-designed-bag", name: "Jute Designed Bag" },
    { slug: "jute-cushion-cover", name: "Jute Cushion Cover" },
    { slug: "tote-bag", name: "Tote Bag" },
    { slug: "shopping-bag", name: "Shopping Bag" },
    { slug: "designed-bag", name: "Designed Bag" },
    { slug: "jute-basket", name: "Jute Basket" },
  ];
  
  for (const c of cats) {
    await prisma.category.upsert({ 
      where: { slug: c.slug }, 
      update: { name: c.name }, 
      create: c 
    });
  }

  // 1) products
  const prods = await parseCsv(path.join(process.cwd(), "seed", "products.csv"));
  for (const p of prods as any[]) {
    if (!p.slug || !p.title) continue; // Skip empty rows
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle || null,
        description: p.description || "",
        images: JSON.stringify((p.image_urls || "").split(",").map((u: string) => ({ 
          url: u.trim(), 
          alt: p.title 
        }))),
        attributes: p.base_attributes_json || "{}",
        status: "ACTIVE",
        categories: { connect: [{ slug: p.category_slug }] },
      },
      update: {
        title: p.title,
        subtitle: p.subtitle || null,
        description: p.description || "",
      },
    });

    console.log(`Created/updated product: ${product.title}`);
  }

  // 2) variants
  const vars = await parseCsv(path.join(process.cwd(), "seed", "variants.csv"));
  for (const v of vars as any[]) {
    if (!v.variant_sku || !v.product_code) continue; // Skip empty rows
    const product = await prisma.product.findFirst({ 
      where: { 
        OR: [
          { slug: { contains: v.product_code.toLowerCase() } }, 
          { title: { contains: v.product_code } }
        ] 
      } 
    });
    
    if (!product) {
      console.log(`Product not found for variant: ${v.product_code}`);
      continue;
    }

    await prisma.variant.upsert({
      where: { sku: v.variant_sku },
      create: {
        sku: v.variant_sku,
        productId: product.id,
        name: [v.size, v.colorway, v.lamination, v.handle_type, v.print, v.pattern]
          .filter(Boolean)
          .join(" / ") || "Default",
        priceBDT: parseInt(v.price_bdt || "0", 10) * 100,
        priceUSD: v.price_usd ? parseInt(v.price_usd, 10) * 100 : null,
        stockQty: parseInt(v.stock_qty || "0", 10),
        options: JSON.stringify({
          size: v.size || null,
          lamination: v.lamination || null,
          handle_type: v.handle_type || null,
          print: v.print || null,
          closure: v.closure || null,
          inner_pocket: v.inner_pocket || null,
          colorway: v.colorway || null,
          lining: v.lining || null,
          pattern: v.pattern || null,
          strap_drop_cm: v.strap_drop_cm ? Number(v.strap_drop_cm) : null,
        }),
      },
      update: {
        stockQty: parseInt(v.stock_qty || "0", 10),
      },
    });

    console.log(`Created/updated variant: ${v.variant_sku}`);
  }

  console.log("Seed completed successfully!");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
