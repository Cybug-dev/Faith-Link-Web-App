import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Mail } from 'lucide-react'
import { createRef, useState, type FormEvent } from 'react'
import { Input } from './input'
import { PasswordInput } from './password-input'

describe('Input', () => {
  it('preserves labels, descriptions, invalid state and the input ref with an icon', () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <>
        <label htmlFor="email">Email</label>
        <Input id="email" ref={ref} startIcon={Mail} aria-invalid aria-describedby="hint" />
        <p id="hint">Check your email address.</p>
      </>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(ref.current).toBe(input)
    expect(input).toHaveAccessibleDescription('Check your email address.')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('retains typed values for native form submission', async () => {
    render(<form aria-label="Profile"><Input aria-label="Name" name="name" /></form>)
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Cybug')
    const form = screen.getByRole('form', { name: 'Profile' }) as HTMLFormElement
    expect(new FormData(form).get('name')).toBe('Cybug')
  })

  it('supports controlled value changes through the existing onChange API', async () => {
    function ControlledInput() {
      const [value, setValue] = useState('')
      return <Input aria-label="Search" value={value} onChange={(event) => setValue(event.target.value)} />
    }
    render(<ControlledInput />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'Joseph')
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('Joseph')
  })

  it('prevents changes to read-only and disabled fields', async () => {
    render(
      <>
        <Input aria-label="Read only" defaultValue="Saved" readOnly />
        <Input aria-label="Disabled" defaultValue="Locked" disabled />
      </>,
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Read only' }), 'change')
    await userEvent.type(screen.getByRole('textbox', { name: 'Disabled' }), 'change')
    expect(screen.getByRole('textbox', { name: 'Read only' })).toHaveValue('Saved')
    expect(screen.getByRole('textbox', { name: 'Disabled' })).toHaveValue('Locked')
  })
})

describe('PasswordInput', () => {
  it('toggles visibility without clearing the value or submitting its form', async () => {
    const onSubmit = vi.fn<(event: FormEvent) => void>((event) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <PasswordInput aria-label="Password" />
      </form>,
    )
    const input = screen.getByLabelText('Password')
    const user = userEvent.setup()
    await user.type(input, 'SafePassword1!')
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveValue('SafePassword1!')
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(input).toHaveAttribute('type', 'password')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it.each(['disabled', 'readOnly'] as const)('disables its toggle when %s', async (state) => {
    render(<PasswordInput aria-label="Password" defaultValue="Saved" {...{ [state]: true }} />)
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(toggle).toBeDisabled()
    await userEvent.click(toggle)
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
  })
})
