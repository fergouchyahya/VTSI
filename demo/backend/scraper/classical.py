from bs4 import BeautifulSoup
from app.schemas import Extraction


def extract(html: str) -> Extraction:
    soup = BeautifulSoup(html, "html.parser")
    records = []
    # Intention pédagogique : ce contrat de sélecteurs ne suit pas la mutation v2.
    for card in soup.select("article.listing"):
        records.append(
            dict(
                id=card["data-id"],
                titre=card.select_one(".title").get_text(),
                secteur=card.select_one(".sector").get_text(),
                montant_fictif=int(card.select_one(".amount").get_text()),
                date=card.select_one("time").get_text(),
            )
        )
    return Extraction.model_validate({"records": records})
