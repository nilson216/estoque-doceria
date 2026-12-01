import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-3 p-4 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="opacity-50">O endereço acessado não existe.</p>
      <Button asChild>
        <Link to="/">Voltar para o início</Link>
      </Button>
    </div>
  )
}

export default NotFoundPage
