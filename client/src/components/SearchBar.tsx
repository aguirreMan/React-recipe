import { useRef } from 'react'
import { useNavigate } from 'react-router'

export default function SearchBar() {
  const navigation = useNavigate()

  const inputRef = useRef<HTMLInputElement>(null)

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = inputRef.current?.value.trim().toLowerCase() || ''
    if (query.length >= 3) navigation(`/recipes?query=${encodeURIComponent(query)}&page=1&isCategory=false`)
  }

  //console.log('query is rendering', inputRef.current?.value)

  return (
    <form onSubmit={handleSubmit} className='w-full'>
      <section className='flex justify-center flex-col items-center w-full px-4'>
        <div className='flex rounded-md overflow-hidden '>
          <input ref={inputRef} id='search-food' type='search' placeholder='tacos, pizza, chicken'
            className='h-4 outline-0 border-0 text-2xl p-5 bg-custom-searchbar hover:bg-custom-searchbar-hover flex-1 min-w-0'
          />
          <button type='submit' className='border-0 bg-custom-button text-amber-100
              cursor-pointer outline-0 w-20 hover:bg-custom-button-hover transition-colors'>
            Search
          </button>
        </div>
      </section>
    </form>
  )
}
