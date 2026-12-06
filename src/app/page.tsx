import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function page() {
    return (
        <div className='h-screen flex-col justify-center items-center flex gap-10'>
            <p className='text-2xl lg:text-4xl font-bold text-center lg:text-left'>Choose the desired demo form</p>
            <div className='flex gap-4 px-4 flex-col lg:flex-row'>
                <Button render={<Link href='/dental-service'>Dental booking form</Link>} className='text-lg lg:text-xl p-5 lg:p-8 rounded-full' size={'lg'}>
                </Button>
                <Button render={<Link href='/plumbing-service'>plumbing booking form</Link>} className='bg-blue-700 hover:bg-blue-600 text-lg lg:text-xl p-5 lg:p-8 rounded-full' size={'lg'}>
                </Button>
            </div>
        </div>
    )
}
