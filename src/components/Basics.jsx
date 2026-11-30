import { Link } from 'react-router-dom'

const basics = [
  {
    title: 'Before You Leave',
    paragraphs: [
      'Check the weather and learn about the area before your trip. Know your route and how long you expect to be outside.',
      'Tell someone where you are going and when you expect to return.',
    ],
  },
  {
    title: 'Basic Items',
    paragraphs: ['Bring important items that can help during unexpected situations.'],
    items: ['Water', 'Food', 'Map', 'Compass', 'Flashlight', 'First-aid supplies', 'Extra clothing', 'Sun protection'],
  },
  {
    title: 'If You Get Lost',
    paragraphs: [
      'Stay calm and think before moving. Moving without knowing your location can make the situation more difficult.',
      'Use your map, compass, phone, or other available tools to understand your location.',
    ],
  },
  {
    title: 'Weather Awareness',
    paragraphs: [
      'Weather can change quickly outdoors. Check the forecast before leaving and pay attention to changing conditions.',
      'Carry clothing that is appropriate for the expected conditions.',
    ],
  },
]

function Basics() {
  return (
    <>
      <section className="page-heading">
        <h1>Outdoor Survival Basics</h1>
        <p>Good preparation can help make an outdoor trip safer. Keep these basics in mind before hiking or camping.</p>
      </section>

      <section className="card-grid" aria-label="Outdoor preparation basics">
        {basics.map((item) => (
          <article className="card" key={item.title}>
            <h2>{item.title}</h2>
            {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {item.items && (
              <ul>{item.items.map((listItem) => <li key={listItem}>{listItem}</li>)}</ul>
            )}
          </article>
        ))}
      </section>

      <section className="section">
        <h2>Emergency Communication</h2>
        <p>A charged phone can be useful, but cell service may not be available everywhere. Plan how you will communicate during an emergency.</p>
      </section>

      <aside className="safety-note">
        <h2>Remember</h2>
        <p>Learn about the location, weather, and possible hazards before leaving.</p>
      </aside>

      <section className="source">
        <h2>Sources</h2>
        <p>General outdoor preparation: <cite>National Park Service, Ten Essentials</cite>.</p>
        <p>Emergency preparedness: <cite>American Red Cross</cite>.</p>
      </section>

      <p><Link className="button" to="/explorer">Explore Survival Skills</Link></p>
    </>
  )
}

export default Basics
