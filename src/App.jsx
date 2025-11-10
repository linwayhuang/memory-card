import { useState, useEffect } from 'react'
import Card from './Card'
import './App.css'

function App() {
  const cardData = [
    { id: 1, name: "Pikachu", clicked: false },
    { id: 2, name: "Charmander", clicked: false },
    { id: 3, name: "Squirtle", clicked: false },
    { id: 4, name: "Bulbasaur", clicked: false },
    { id: 5, name: "Eevee", clicked: false },
    { id: 6, name: "Jigglypuff", clicked: false },
  ];
  // Function to change cards, to update/keep track of score, function to get image
  const [score, setScore] = useState(0);

  const [bestScore, setBestScore] = useState(0);

  const [cardCollection, setCardCollection] = useState([]);

  function ShuffleCards(cards) {
    const result = [...cards] // Copy the array since react doesn't like to mutate the original array
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1)); // Fisher-Yates shuffle (pure shuffle)
      [result[i], result[j]] = [result[j], result[i]] // Swap place between the two cards
    }
    return result;
  }

  function resetGame() { // You need an ID when you need to compare to an existing value in an array

    setScore(0);

    // Reset and shuffle cards at the same time
    setCardCollection(prevCards => // Use state updater here as it is one of the cases: toggling booleans, updating arrays or objects, incrementing counters, modifying lists (like in this game)
      ShuffleCards(prevCards.map(card => ({...card, clicked: false})))); // Right here, you are using the state updater and accessing each individual card data
  }

  function handleCardClick(id) {
    setCardCollection((prevCards) => {
      const clickedCard = prevCards.find((card) => card.id === id);

      if (clickedCard.clicked) {
        // Lose condition: clicked same card twice
        resetGame();
        return prevCards; // keep old array (resetGame will handle resetting)
      } else {
        // Valid click
        const updatedCards = prevCards.map((card) =>
          card.id === id ? { ...card, clicked: true } : card
        );
        const newScore = score + 1;
        setScore(newScore);

        if (newScore > bestScore) {
          setBestScore(newScore);
        }

        return ShuffleCards(updatedCards);
      }
    });
  }

  // --- Fetch Pokémon data on mount ---
  useEffect(() => {
    async function fetchPokemons() {
      try {
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=12");
        const data = await response.json();

        // Fetch detailed info for each Pokémon (to get image)
        const details = await Promise.all(
          data.results.map(async (pokemon) => {
            const res = await fetch(pokemon.url);
            const info = await res.json();
            return {
              id: info.id,
              name: info.name,
              image: info.sprites.other["official-artwork"].front_default,
              clicked: false,
            };
          })
        );

        setCardCollection(ShuffleCards(details));
      } catch (error) {
        console.error("Error fetching Pokémon data:", error);
      }
    }

    fetchPokemons();
  }, []);

  
  return (
    <div className='app'>
      <header className='header'>
        <h1>Memory Card Game</h1>
        <p>Explaination</p>
        <div className='scores'>
          <p>Score: {score}</p>
          <p>Best Score: {bestScore}</p>
        </div>
      </header>
      <div className='card-grid'>
        {cardCollection.length === 0 ? (
          <p>Loading Pokémon...</p>
        ) : (
          cardCollection.map((card) => (
            <Card
              key={card.id}
              id={card.id}
              name={card.name}
              image={card.image}
              onClick={handleCardClick}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default App
