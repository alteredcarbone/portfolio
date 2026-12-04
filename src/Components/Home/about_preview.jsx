import {Link} from "react-router-dom";
import "../../assets/Style/components/Home/aboutpreview.scss"
export default function Aboutpreview(){
    return (
        <section className="about_preview">

            <div className="about_text">
                <h2>À propos de moi</h2>

                <p>Après la pâtisserie, j’ai suivi une formation en développement web chez OpenClassrooms.</p>

                <Link to="/about">Découvrir mon parcours</Link>
            </div>

        </section>
    )
}
