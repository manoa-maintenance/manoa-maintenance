import Image from 'next/image';
import { Container } from 'react-bootstrap';

/** The Home page. */
const Home = () => (
  <main className="facility-landing">
    <Container fluid className="facility-content">
      <h1>REPORT YOUR FACILITIES!</h1>

      <Image
        src="/mm_logo.png"
        alt="Manoa Maintenance"
        width={1087}
        height={565}
        priority
        className="facility-logo"
      />

      <p>
        A PLACE FOR UH MANOA STUDENTS TO REPORT
        <br />
        BROKEN OR DAMAGED FACILITIES
      </p>
    </Container>
  </main>
);

export default Home;
