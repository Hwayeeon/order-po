"use client";

import { ProductCard } from "@/components/layouts/product-card";

const products = [
  {
    id: 1,
    name: "macaroni schotel",
    price: 50000,
    image: "/macaroni-schotel.jpeg",
    description: "Macaroni schotel Rp 50.000 (250 gram)",
    category: "Makanan Ringan",
    isNew: true,
  },
  {
    id: 2,
    name: "Keripik Tempe",
    price: 20000,
    image: "/keripik-tempe.jpeg",
    description: "Keripik Tempe Rp 20.000 / 1 bungkus (100 gram)",
    category: "Makanan Ringan",
    isNew: true,
  },
  {
    id: 3,
    name: "Pempek Ikan",
    price: 50000,
    image: "/pempek-ikan.jpeg",
    description: "Harga Rp 50.000 isi 8 frozen",
    category: "Makanan Ringan",
    isNew: true,
  },
  {
    id: 4,
    name: "Chicken Egg Roll",
    price: 25000,
    image: "/chicken-egg-roll.jpeg",
    description: "Harga Rp 25.000 / 1pcs (ukuran 14cm)",
    category: "Makanan Ringan",
    isNew: true,
  },
  {
    id: 5,
    name: "Flazz A",
    price: 100000,
    image: "/flazz-a.png",
    description: "Flazz A 100.000 / pcs",
    category: "Kartu",
  },
  {
    id: 6,
    name: "Flazz B",
    price: 100000,
    image: "/flazz-b.png",
    description: "Flazz B 100.000 / pcs",
    category: "Kartu",
  },
  {
    id: 7,
    name: "Flazz C",
    price: 100000,
    image: "/flazz-c.png",
    description: "Flazz C 100.000 / pcs",
    category: "Kartu",
  },
  {
    id: 8,
    name: "Flazz D",
    price: 100000,
    image: "/flazz-d.png",
    description: "Flazz D 100.000 / pcs",
    category: "Kartu",
  },
  {
    id: 9,
    name: "Flazz E",
    price: 100000,
    image: "/flazz-e.png",
    description: "Flazz E 100.000 / pcs",
    category: "Kartu",
  },
  {
    id: 10,
    name: "Asinan Sayur",
    price: 35000,
    image: "/asinan-sayur.jpeg",
    description:
      "Asinan sayur bumbu kacang atau bumbu cuka ebi Rp 35.000 / 1 porsi",
    category: "Makanan Ringan",
  },
  {
    id: 11,
    name: "Sate Babi",
    price: 100000,
    image: "/sate-babi.jpeg",
    description: "Sate babi Rp 100.000 / 10 tusuk",
    category: "Sate",
  },
  {
    id: 12,
    name: "Kentang Ebi",
    price: 50000,
    image: "/kentang-ebi.jpeg",
    description: "Kentang ebi Rp 50.000 / 1 bungkus",
    category: "Makanan Ringan",
  },
  {
    id: 13,
    name: "Asinan Buah",
    price: 35000,
    image: "/asinan-buah.jpeg",
    description: "Asinan buah Rp 35.000 / 1 porsi",
    category: "Sayuran",
  },
  {
    id: 14,
    name: "Brownies Tiramond",
    price: 65000,
    image: "/brownies-tiramond.jpeg",
    description: "Brownies tiramond Rp 65.000 / 1 box ukuran (10 x 20cm)",
    category: "Kue",
  },
  {
    id: 15,
    name: "Brownies Almond",
    price: 65000,
    image: "/brownies-almond.jpeg",
    description: "Brownies almond Rp 65.000 / 1 box ukuran (10 x 20cm)",
    category: "Kue",
  },
  {
    id: 16,
    name: "Brownies Choco Crunchy",
    price: 65000,
    image: "/brownies-choco-crunchy.jpeg",
    description: "Brownies choco crunchy Rp 65.000 / 1 box ukuran (10 x 20cm)",
    category: "Kue",
  },
  {
    id: 17,
    name: "Brownies Keju",
    price: 65000,
    image: "/brownies-keju.jpeg",
    description: "Brownies keju Rp 65.000 / 1 box ukuran (10 x 20cm)",
    category: "Kue",
  },
  {
    id: 18,
    name: "Siomay",
    price: 50000,
    image: "/siomay.jpeg",
    description: "Siomay Rp 50.000 / 1 porsi (10 pcs)",
    category: "Makanan Ringan",
  },
];

export function ProductGrid() {
  return (
    <section className="space-y-12">
      {/* Section Header */}
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black tracking-tight">
          Menu Pilihan Kami
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Nikmati berbagai pilihan makanan tradisional dan modern yang dibuat
          dengan bahan-bahan segar dan bumbu autentik
        </p>
      </div>

      {/* Product Count */}
      <div className="text-center">
        <p className="text-muted-foreground">
          Menampilkan semua {products.length} menu
        </p>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
