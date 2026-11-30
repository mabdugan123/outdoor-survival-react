import { useEffect, useState } from 'react'
import { get, ref } from 'firebase/database'
import { database } from '../firebase'

function imageUrl(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

function SkillCard({ item, onClick }) {
  return (
    <article className="card">
      <img src={imageUrl(item.image)} alt={item.imageAlt} />
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      <button type="button" onClick={onClick}>
        {item.buttonText}
      </button>
    </article>
  )
}

function Explorer() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryId, setCategoryId] = useState(null)
  const [skillId, setSkillId] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function fetchSkills() {
      try {
        const snapshot = await get(ref(database, 'skills'))

        if (!snapshot.exists()) {
          throw new Error('No survival skills were found in the database.')
        }

        const loadedData = snapshot.val()
        if (!loadedData || !Array.isArray(loadedData.categories)) {
          throw new Error('The skills data is missing or has an invalid format.')
        }

        if (!cancelled) {
          setData(loadedData)
          setError('')
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'Could not load skills. Please try again.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchSkills()
    return () => {
      cancelled = true
    }
  }, [])

  async function retryLoading() {
    setLoading(true)
    setError('')

    try {
      const snapshot = await get(ref(database, 'skills'))
      if (!snapshot.exists()) throw new Error('No survival skills were found in the database.')
      const loadedData = snapshot.val()
      if (!loadedData || !Array.isArray(loadedData.categories)) {
        throw new Error('The skills data is missing or has an invalid format.')
      }
      setData(loadedData)
    } catch (loadError) {
      setError(loadError.message || 'Could not load skills. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <p className="loading" role="status">Loading survival skills…</p>
  }

  if (error) {
    return (
      <section className="page-heading">
        <h1>Survival Skills Explorer</h1>
        <p className="error" role="alert">{error}</p>
        <button
          type="button"
          onClick={retryLoading}
        >
          Try Again
        </button>
      </section>
    )
  }

  const category = data.categories.find((item) => item.id === categoryId)
  const skill = category?.skills.find((item) => item.id === skillId)

  if (skill) {
    const details = skill.details

    return (
      <article className="skill-page">
        <button type="button" onClick={() => setSkillId(null)}>
          ← Back to {category.name}
        </button>

        <h1>{details.name}</h1>
        <img src={imageUrl(details.image)} alt={details.imageAlt} />

        {details.introduction.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}

        {details.sections.map((section, index) => (
          <section key={index}>
            <h2>{section.heading}</h2>
            {(section.paragraphs ?? []).map((paragraph, paragraphIndex) => (
              <p key={paragraphIndex}>{paragraph}</p>
            ))}
            {section.items?.length > 0 && (
              <ul>
                {section.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </section>
        ))}

        <aside className="safety-note">
          <h2>{details.safety.heading}</h2>
          {details.safety.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </aside>

        <section className="source">
          <h2>{details.sources.heading}</h2>
          {details.sources.paragraphs.map((source, index) => (
            <p key={index}>
              {source.prefix}{' '}
              <cite>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label}
                </a>
              </cite>
            </p>
          ))}
        </section>
      </article>
    )
  }

  if (category) {
    return (
      <>
        <section className="page-heading">
          <h1>{category.heading.title}</h1>
          <p>{category.heading.description}</p>
        </section>

        <section className="card-grid" aria-label={category.gridLabel}>
          {category.skills.map((item) => (
            <SkillCard
              key={item.id}
              item={item}
              onClick={() => setSkillId(item.id)}
            />
          ))}
        </section>

        <button type="button" onClick={() => setCategoryId(null)}>
          ← Back to Explorer
        </button>
      </>
    )
  }

  return (
    <>
      <section className="page-heading">
        <h1>{data.heading.title}</h1>
        <p>{data.heading.description}</p>
      </section>

      <p>Choose a category, then choose a skill to read its guide.</p>

      <section className="card-grid" aria-label={data.gridLabel}>
        {data.categories.map((item) => (
          <SkillCard
            key={item.id}
            item={item}
            onClick={() => setCategoryId(item.id)}
          />
        ))}
      </section>
    </>
  )
}

export default Explorer
