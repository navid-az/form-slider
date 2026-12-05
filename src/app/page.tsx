import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function page() {
    return (
        <div className='h-screen flex-col justify-center items-center flex gap-10'>
            <p className='text-4xl font-bold'>Choose the desired demo form</p>
            <div className='flex gap-4'>
                <Button render={<Link href='/dental-service'>Dental booking form</Link>} className='text-xl p-8 rounded-full' size={'lg'}>
                </Button>
                <Button render={<Link href='/plumbing-service'>plumbing booking form</Link>} className='bg-blue-700 hover:bg-blue-600 text-xl p-8 rounded-full' size={'lg'}>
                </Button>
            </div>
        </div>
    )
}
