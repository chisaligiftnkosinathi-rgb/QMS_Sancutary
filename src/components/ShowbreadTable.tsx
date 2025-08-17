"use client"

export default function ShowbreadTable() {
  const breads = [
    "Give us this day our daily bread — Matthew 6:11",
    "Man shall not live by bread alone, but by every word — Matthew 4:4",
    "I am the bread of life — John 6:35",
    "Blessed are they which do hunger and thirst after righteousness — Matthew 5:6"
  ]

  return (
    <div className="bg-amber-50 shadow-md p-4 rounded-xl mt-6">
      <h2 className="text-xl font-bold text-amber-700 mb-3">🍞 Table of Showbread</h2>
      <p className="italic mb-4">Daily Bread of Life</p>
      
      <ul className="grid grid-cols-2 gap-3">
        {breads.map((verse, i) => (
          <li key={i} className="p-3 bg-white rounded-md shadow-sm text-sm text-center">
            {verse}
          </li>
        ))}
      </ul>
    </div>
  )
}
