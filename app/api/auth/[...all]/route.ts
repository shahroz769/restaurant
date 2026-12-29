import { auth, configured } from '@/lib/auth';
async function handler(request: Request) {
    if (!configured()) return Response.json({ message: 'Sign-in unavailable' }, { status: 503 });
    return auth().handler(request);
}
export { handler as GET, handler as POST };
