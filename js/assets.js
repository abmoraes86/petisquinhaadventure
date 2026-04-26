window.PA = window.PA || {};

PA.Assets = {
  images: {},

  load() {
    const files = {
      cat: "assets/petisquinha_sheet.png",
      rat: "assets/rat_sheet.png",
      ratStrong: "assets/rat_strong_sheet_fixed.png",
      ratBoss: "assets/rat_boss_sheet_fixed.png",
      fish: "assets/fish_sheet.png",
      bg: "assets/alley_bg_polished_long.png",
      barrierA: "assets/props/barrier_a.png",
      barrierB: "assets/props/barrier_b.png",
      crate: "assets/props/crate.png",
      bagSingle: "assets/props/bag_single.png",
      bagsDouble: "assets/props/bags_double.png",
    };

    const jobs = Object.entries(files).map(([key, src]) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { this.images[key] = img; resolve(img); };
      img.onerror = () => reject(new Error(`Não foi possível carregar: ${src}`));
      img.src = src;
    }));

    return Promise.all(jobs);
  },
};
