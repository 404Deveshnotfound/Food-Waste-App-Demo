import { useEffect, useState } from "react";

function Memes() {
  /* ================= PREMIUM MEMES ================= */
  const memes = [
    { id: 1, url: "https://miro.medium.com/v2/resize:fit:1000/0*TAST8ykk8TCs_6Et.jpeg" },
    { id: 2, url: "https://miro.medium.com/v2/resize:fit:1400/0*AEFiC3urHPvOJ7fS.jpeg" },
    { id: 3, url: "https://media.makeameme.org/created/food-waste-5a9271.jpg" },
    { id: 4, url: "https://media.makeameme.org/created/if-you-just-76cc3e2ea5.jpg" },
    { id: 5, url: "https://i.imgflip.com/7acncf.jpg" },
    { id: 6, url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTr_ag4o1VgiL6rV3-T4l1bM0LiMjts7N-Qg&s" },
    { id: 7, url: "https://i.imgflip.com/ooxbn.jpg" },
    { id: 8, url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLgnRoBE366yvYv-1CbMuJ44gUyuZubk5TUw&s" },
    { id: 9, url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5yru6M3_lUR2JbDRB1--1KZmUmMayEu699g&s" },
    { id: 10, url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8znaLlRABN_P2QP9XNKJhpG9TjK4ZBst-Rg&s  " },
    { id: 11, url: "https://images.unsplash.com/photo-1551782450-a2132b4ba21d" },
    { id: 12, url: "https://images.unsplash.com/photo-1498837167922-ddd27525d352" },
    { id: 13, url: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543" },
    { id: 14, url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1" },
    { id: 15, url: "https://images.unsplash.com/photo-1523987355523-c7b5b0723c6a" },
    { id: 16, url: "https://images.unsplash.com/photo-1473093226795-af9932fe5856" },
    { id: 17, url: "https://images.unsplash.com/photo-1562967916-eb82221dfb92" },
    { id: 18, url: "https://images.unsplash.com/photo-1484723091739-30a097e8f929" },
    { id: 19, url: "https://images.unsplash.com/photo-1505253213348-cd54c92b37c1" },
    { id: 20, url: "https://images.unsplash.com/photo-1547592180-85f173990554" }
  ];

  /* ================= USERNAMES ================= */
  const names = [
    "EcoKnight",
    "ZeroWasteHero",
    "GreenMindset",
    "FoodSaverX",
    "WasteWatcher",
    "SustainBro",
    "CleanPlateClub",
    "EcoVibesOnly",
    "RecycleLegend",
    "PlanetProtector",
    "LeftoverKing",
    "WasteLessQueen",
    "FoodGuardian",
    "GreenWarrior",
    "EcoHustler",
    "SaveThePlate",
    "TrashToTreasure",
    "MinimalWaste",
    "SmartEater",
    "EarthSaver"
  ];

  const [feed, setFeed] = useState([]);

  useEffect(() => {
    const randomized = memes.map((meme) => ({
      ...meme,
      user: names[Math.floor(Math.random() * names.length)]
    }));

    setFeed(randomized);
  }, []);

  /* ================= UI ================= */
  return (
    <div className="memes-page">
      <h2 className="memes-title">🔥 Food Waste Awareness</h2>

      <div className="memes-grid">
        {feed.map((meme) => (
          <div key={meme.id} className="meme-card">

            <div className="meme-user">
              👤 {meme.user}
            </div>

            <img
              src={`${meme.url}?auto=format&fit=crop&w=500&q=80`}
              alt="meme"
              className="meme-img"
            />

          </div>
        ))}
      </div>
    </div>
  );
}

export default Memes;