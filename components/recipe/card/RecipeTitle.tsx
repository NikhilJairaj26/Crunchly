import Link from "next/link";

type Props = {

    slug: string;

    title: string;

};

export default function RecipeTitle({

    slug,

    title,

}: Props) {

    return (

        <Link
            href={`/recipes/${slug}`}
        >

            <h2
                className="
                    text-2xl

                    font-bold

                    leading-tight

                    hover:text-amber-700

                    transition-colors
                "
            >

                {title}

            </h2>

        </Link>

    );

}